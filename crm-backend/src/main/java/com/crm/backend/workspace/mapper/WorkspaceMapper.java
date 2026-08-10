package com.crm.backend.workspace.mapper;

import com.crm.backend.workspace.dto.PersonalTaskDto;
import com.crm.backend.workspace.dto.PinnedItemDto;
import com.crm.backend.workspace.dto.StickyNoteDto;
import com.crm.backend.workspace.entity.PersonalTask;
import com.crm.backend.workspace.entity.PinnedItem;
import com.crm.backend.workspace.entity.StickyNote;
import org.springframework.stereotype.Component;

@Component
public class WorkspaceMapper {

    public StickyNoteDto toStickyNoteDto(StickyNote entity) {
        if (entity == null) return null;
        StickyNoteDto dto = new StickyNoteDto();
        dto.setId(entity.getId());
        dto.setTitle(entity.getTitle());
        dto.setContent(entity.getContent());
        dto.setColor(entity.getColor());
        dto.setPositionX(entity.getPositionX());
        dto.setPositionY(entity.getPositionY());
        dto.setWidth(entity.getWidth());
        dto.setHeight(entity.getHeight());
        dto.setIsPinned(entity.getIsPinned());
        dto.setIsArchived(entity.getIsArchived());
        dto.setReminderAt(entity.getReminderAt());
        return dto;
    }

    public StickyNote toStickyNoteEntity(StickyNoteDto dto) {
        if (dto == null) return null;
        StickyNote entity = new StickyNote();
        entity.setTitle(dto.getTitle());
        entity.setContent(dto.getContent());
        entity.setColor(dto.getColor());
        entity.setPositionX(dto.getPositionX());
        entity.setPositionY(dto.getPositionY());
        entity.setWidth(dto.getWidth());
        entity.setHeight(dto.getHeight());
        entity.setIsPinned(dto.getIsPinned() != null ? dto.getIsPinned() : false);
        entity.setIsArchived(dto.getIsArchived() != null ? dto.getIsArchived() : false);
        entity.setReminderAt(dto.getReminderAt());
        return entity;
    }

    public PersonalTaskDto toPersonalTaskDto(PersonalTask entity) {
        if (entity == null) return null;
        PersonalTaskDto dto = new PersonalTaskDto();
        dto.setId(entity.getId());
        dto.setTitle(entity.getTitle());
        dto.setDescription(entity.getDescription());
        dto.setPriority(entity.getPriority());
        dto.setStatus(entity.getStatus());
        dto.setDueDate(entity.getDueDate());
        dto.setOrderIndex(entity.getOrderIndex());
        return dto;
    }

    public PersonalTask toPersonalTaskEntity(PersonalTaskDto dto) {
        if (dto == null) return null;
        PersonalTask entity = new PersonalTask();
        entity.setTitle(dto.getTitle());
        entity.setDescription(dto.getDescription());
        entity.setPriority(dto.getPriority());
        entity.setStatus(dto.getStatus());
        entity.setDueDate(dto.getDueDate());
        entity.setOrderIndex(dto.getOrderIndex() != null ? dto.getOrderIndex() : 0);
        return entity;
    }

    public PinnedItemDto toPinnedItemDto(PinnedItem entity) {
        if (entity == null) return null;
        PinnedItemDto dto = new PinnedItemDto();
        dto.setId(entity.getId());
        dto.setEntityType(entity.getEntityType());
        dto.setEntityId(entity.getEntityId());
        return dto;
    }

    public PinnedItem toPinnedItemEntity(PinnedItemDto dto) {
        if (dto == null) return null;
        PinnedItem entity = new PinnedItem();
        entity.setEntityType(dto.getEntityType());
        entity.setEntityId(dto.getEntityId());
        return entity;
    }
}


