import React, { useState } from 'react';
import { useNavigate, useParams, useOutletContext } from 'react-router-dom';
import { useContact } from '../hooks/useContacts';
import { useAuth } from '../../auth/hooks/useAuth';
import { ArrowLeft, Edit, Mail, Phone, Building2, MapPin, Linkedin, Calendar, Briefcase } from 'lucide-react';
import { Badge } from '../../../components/ui/Badge';
import { dealApi } from '../../deal/api/dealApi';
import { CRMDeal } from '../../../types/crm.types';
import { ActivityTimeline } from '../../activity/components/ActivityTimeline';
import { NotesSection } from '../../note/components/NotesSection';
import { AttachmentManager } from '../../attachment/components/AttachmentManager';
export const ContactDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contact, loading } = useContact(id);
  const { currentUser } = useAuth();
  const { setPageTitle } = useOutletContext<{ setPageTitle: (t: string) => void }>();
  const [contactDeals, setContactDeals] = useState<CRMDeal[]>([]);
  const [dealsLoading, setDealsLoading] = useState(false);

  React.useEffect(() => {
    if (contact) {
      setPageTitle(`Contact: ${contact.firstName} ${contact.lastName}`);
    }
    return () => setPageTitle('');
  }, [contact, setPageTitle]);

  React.useEffect(() => {
    if (contact) {
      const fetchDeals = async () => {
        setDealsLoading(true);
        try {
          const res = await dealApi.getDeals({ contactId: Number(id), size: 10 });
          setContactDeals(res.content);
        } catch (err) {
          console.error(err);
        } finally {
          setDealsLoading(false);
        }
      };
      fetchDeals();
    }
  }, [id, contact]);

  const canEdit = ['ADMIN', 'SALES_MANAGER', 'SALES'].includes(currentUser?.role || '');

  if (loading) {
    return <div className="text-center py-12 text-crm-muted">Loading contact details...</div>;
  }

  if (!contact) {
    return <div className="text-center py-12 text-crm-muted">Contact not found</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/contacts')}
            className="p-2 bg-crm-surface border border-crm-border rounded-lg text-crm-muted hover:text-crm-text transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-crm-primary/20 text-crm-primary flex items-center justify-center font-bold text-xl">
              {`${contact.firstName?.[0] || ''}${contact.lastName?.[0] || ''}`.toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-crm-text">{`${contact.firstName} ${contact.lastName}`}</h1>
                <Badge variant={contact.status === 'ACTIVE' ? 'active' : 'inactive'}>{contact.status}</Badge>
                {contact.isPrimary && <Badge variant="purple">PRIMARY</Badge>}
              </div>
              <p className="text-sm text-crm-muted">{contact.designation} at {contact.companyName}</p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {canEdit && (
            <button 
              onClick={() => navigate(`/contacts/${contact.id}/edit`)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-crm-primary hover:bg-crm-primary-hover text-white rounded-lg font-medium transition-colors"
            >
              <Edit className="w-4 h-4" />
              Edit Contact
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold text-crm-text">Contact Info</h2>
            
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-sm">
                <Mail className="w-5 h-5 text-crm-muted shrink-0" />
                <div>
                  <p className="text-crm-muted mb-1">Email</p>
                  <a href={`mailto:${contact.email}`} className="text-crm-primary hover:underline">{contact.email}</a>
                </div>
              </div>

              {contact.phone && (
                <div className="flex items-start gap-3 text-sm">
                  <Phone className="w-5 h-5 text-crm-muted shrink-0" />
                  <div>
                    <p className="text-crm-muted mb-1">Phone</p>
                    <a href={`tel:${contact.phone}`} className="text-crm-text hover:text-crm-primary transition-colors">{contact.phone}</a>
                  </div>
                </div>
              )}

              {contact.mobile && (
                <div className="flex items-start gap-3 text-sm">
                  <Phone className="w-5 h-5 text-crm-muted shrink-0" />
                  <div>
                    <p className="text-crm-muted mb-1">Mobile</p>
                    <a href={`tel:${contact.mobile}`} className="text-crm-text hover:text-crm-primary transition-colors">{contact.mobile}</a>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3 text-sm">
                <Building2 className="w-5 h-5 text-crm-muted shrink-0" />
                <div>
                  <p className="text-crm-muted mb-1">Customer / Company</p>
                  <p className="text-crm-text font-medium">{contact.companyName}</p>
                </div>
              </div>

              {contact.department && (
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="w-5 h-5 text-crm-muted shrink-0" />
                  <div>
                    <p className="text-crm-muted mb-1">Department</p>
                    <p className="text-crm-text">{contact.department}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-crm-card border border-crm-border rounded-xl p-6 space-y-6">
            <h2 className="text-lg font-semibold text-crm-text">Additional Details</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-crm-muted">Contact Code</span>
                <span className="font-mono text-crm-text">{contact.contactCode}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-crm-muted">Preferred Comm.</span>
                <span className="text-crm-text capitalize">{contact.preferredCommunication.toLowerCase()}</span>
              </div>
              
              {contact.birthday && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-crm-muted flex items-center gap-2"><Calendar className="w-4 h-4" /> Birthday</span>
                  <span className="text-crm-text">{new Date(contact.birthday).toLocaleDateString()}</span>
                </div>
              )}
              
              {contact.linkedinUrl && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-crm-muted flex items-center gap-2"><Linkedin className="w-4 h-4" /> LinkedIn</span>
                  <a href={contact.linkedinUrl} target="_blank" rel="noreferrer" className="text-crm-primary hover:underline truncate max-w-[120px]">Profile</a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Main Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Associated Deals */}
          <div className="bg-crm-card border border-crm-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-crm-text mb-4">Associated Deals</h2>
            {dealsLoading ? (
              <p className="text-crm-muted text-sm">Loading deals...</p>
            ) : contactDeals.length === 0 ? (
              <div className="flex flex-col items-center justify-center min-h-[100px] text-center">
                <Briefcase className="w-8 h-8 text-crm-muted opacity-20 mb-2" />
                <p className="text-sm text-crm-muted">No associated deals.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contactDeals.map((deal: any) => (
                  <div key={deal.id} className="bg-crm-surface border border-crm-border rounded-xl p-4 hover:border-crm-primary/50 transition-colors cursor-pointer" onClick={() => navigate('/deals')}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-semibold text-crm-text truncate max-w-[150px] text-sm">{deal.title}</h3>
                        <p className="text-xs text-crm-muted">{deal.dealCode}</p>
                      </div>
                      <Badge variant={deal.status === 'ACTIVE' ? 'active' : 'inactive'}>{deal.stage}</Badge>
                    </div>
                    <div className="mt-3 text-sm">
                      <p className="font-bold text-crm-primary">${deal.value?.toLocaleString() ?? 0}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Future Meetings Module Placeholder */}
          <div className="bg-crm-card border border-crm-border rounded-xl p-6 flex flex-col items-center justify-center min-h-[150px] text-center">
            <Calendar className="w-10 h-10 text-crm-muted opacity-20 mb-3" />
            <h3 className="text-md font-medium text-crm-text mb-1">Calendar & Meetings</h3>
            <p className="text-sm text-crm-muted">This module is being implemented.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-crm-card border border-crm-border rounded-xl p-6 h-[700px] flex flex-col">
              <NotesSection entityType="CONTACT" entityId={id || ''} />
            </div>
            <div className="bg-crm-card border border-crm-border rounded-xl p-6 h-[700px] flex flex-col">
              <AttachmentManager entityType="CONTACT" entityId={id || ''} />
            </div>
          </div>
          
          <div className="bg-crm-card border border-crm-border rounded-xl p-6 min-h-[400px]">
            <ActivityTimeline entityType="CONTACT" entityId={Number(id)} />
          </div>
        </div>
      </div>
    </div>
  );
};

