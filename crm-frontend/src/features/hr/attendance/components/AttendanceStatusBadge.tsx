import React from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';

interface Props {
  status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LATE' | 'ON_LEAVE';
}

export const AttendanceStatusBadge: React.FC<Props> = ({ status }) => {
  const config = {
    PRESENT: { color: 'text-green-400', icon: CheckCircle, label: 'Present' },
    ABSENT: { color: 'text-red-400', icon: XCircle, label: 'Absent' },
    HALF_DAY: { color: 'text-yellow-400', icon: Clock, label: 'Half Day' },
    LATE: { color: 'text-orange-400', icon: AlertCircle, label: 'Late' },
    ON_LEAVE: { color: 'text-blue-400', icon: CheckCircle, label: 'On Leave' },
  };

  const { color, icon: Icon, label } = config[status] || config.PRESENT;

  return (
    <span className={`flex items-center text-sm font-bold ${color}`}>
      <Icon className="w-4 h-4 mr-1.5" />
      {label}
    </span>
  );
};
