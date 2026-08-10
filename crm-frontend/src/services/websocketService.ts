import { Client, StompSubscription } from '@stomp/stompjs';

class WebSocketService {
  private client: Client | null = null;
  private isConnected = false;
  private listeners: Map<string, Set<(data: any) => void>> = new Map();
  private stompSubscriptions: Map<string, StompSubscription> = new Map();

  public getIsConnected(): boolean {
    return this.isConnected;
  }

  public connect() {
    if (this.client && this.client.active) return;

    this.client = new Client({
      brokerURL: 'ws://localhost:8080/ws',
      reconnectDelay: 3000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('STOMP WebSocket connected successfully');
        this.isConnected = true;
        this.resubscribeAll();
      },
      onStompError: (frame) => {
        console.warn('STOMP WebSocket error:', frame.headers['message']);
      },
      onWebSocketClose: () => {
        this.isConnected = false;
        this.stompSubscriptions.clear(); // Clear all subscriptions, they must be recreated on reconnect
      }
    });

    this.client.activate();
  }

  private subscribeToBroker(topic: string) {
    if (!this.client || !this.client.connected) return;
    
    // If already subscribed to the broker for this topic, do nothing
    if (this.stompSubscriptions.has(topic)) return;

    const subscription = this.client.subscribe(topic, message => {
      const callbacks = this.listeners.get(topic);
      if (!callbacks) return;
      
      try {
        const payload = JSON.parse(message.body);
        callbacks.forEach(cb => cb(payload));
      } catch (e) {
        callbacks.forEach(cb => cb(message.body));
      }
    });
    
    this.stompSubscriptions.set(topic, subscription);
  }

  private resubscribeAll() {
    this.listeners.forEach((_, topic) => {
      this.subscribeToBroker(topic);
    });
  }

  public subscribe(topic: string, callback: (data: any) => void): () => void {
    if (!this.listeners.has(topic)) {
      this.listeners.set(topic, new Set());
    }
    this.listeners.get(topic)!.add(callback);

    this.connect();

    if (this.client && this.client.connected) {
      this.subscribeToBroker(topic);
    }

    return () => {
      const set = this.listeners.get(topic);
      if (set) {
        set.delete(callback);
        if (set.size === 0) {
          this.listeners.delete(topic);
          // Also unsubscribe from the broker
          const sub = this.stompSubscriptions.get(topic);
          if (sub) {
            sub.unsubscribe();
            this.stompSubscriptions.delete(topic);
          }
        }
      }
    };
  }

  public disconnect() {
    if (this.client) {
      this.client.deactivate();
      this.client = null;
      this.isConnected = false;
      this.stompSubscriptions.clear();
    }
  }
}

export const websocketService = new WebSocketService();
