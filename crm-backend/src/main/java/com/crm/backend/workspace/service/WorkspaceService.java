package com.crm.backend.workspace.service;

import com.crm.backend.workspace.dto.PersonalTaskDto;
import com.crm.backend.workspace.dto.PinnedItemDto;
import com.crm.backend.workspace.dto.StickyNoteDto;

import java.util.List;

public interface WorkspaceService {
    // Sticky Notes
    StickyNoteDto createStickyNote(StickyNoteDto dto);
    StickyNoteDto updateStickyNote(Long id, StickyNoteDto dto);
    void deleteStickyNote(Long id);
    List<StickyNoteDto> getAllStickyNotes();

    // Personal Tasks
    PersonalTaskDto createPersonalTask(PersonalTaskDto dto);
    PersonalTaskDto updatePersonalTask(Long id, PersonalTaskDto dto);
    void deletePersonalTask(Long id);
    List<PersonalTaskDto> getAllPersonalTasks();
    void reorderPersonalTasks(List<Long> taskIds);

    // Pinned Items
    PinnedItemDto createPinnedItem(PinnedItemDto dto);
    void deletePinnedItem(Long id);
    List<PinnedItemDto> getAllPinnedItems();
}



