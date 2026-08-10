import React from 'react';
import { SearchBar } from '../../../components/ui/SearchBar';
import { FilterDropdown, FilterOption } from '../../../components/ui/FilterDropdown';
import { UserFilterCriteria, UserRole } from '../types/user.types';

export interface UserFilterBarProps {
  criteria: UserFilterCriteria;
  onFilterChange: (filters: Partial<UserFilterCriteria>) => void;
}

const roleOptions: FilterOption[] = [
  { label: 'ADMIN', value: 'ADMIN' },
  { label: 'SALES_MANAGER', value: 'SALES_MANAGER' },
  { label: 'SALES', value: 'SALES' },
  { label: 'SUPPORT', value: 'SUPPORT' },
];

const statusOptions: FilterOption[] = [
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
  { label: 'Deleted', value: 'deleted' },
];

export const UserFilterBar: React.FC<UserFilterBarProps> = ({
  criteria,
  onFilterChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 glass-card rounded-2xl border border-crm-border">
      {/* Search Input */}
      <div className="w-full sm:w-80">
        <SearchBar
          value={criteria.name || ''}
          onChange={(val) => onFilterChange({ name: val })}
          placeholder="Search by name or email..."
        />
      </div>

      {/* Filter Selects */}
      <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
        <FilterDropdown
          label="Role"
          options={roleOptions}
          value={criteria.role || ''}
          onChange={(val) => onFilterChange({ role: val as UserRole | '' })}
          className="w-full sm:w-40"
        />

        <FilterDropdown
          label="Status"
          options={statusOptions}
          value={criteria.status || ''}
          onChange={(val) =>
            onFilterChange({ status: val as 'active' | 'inactive' | 'deleted' | '' })
          }
          className="w-full sm:w-40"
        />
      </div>
    </div>
  );
};

