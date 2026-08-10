package com.crm.backend.workspace.controller;

import com.crm.backend.workspace.dto.PersonalTaskDto;
import com.crm.backend.workspace.dto.PinnedItemDto;
import com.crm.backend.workspace.dto.StickyNoteDto;
import com.crm.backend.workspace.service.WorkspaceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspace")
@RequiredArgsConstructor
@Tag(name = "My Workspace", description = "Endpoints for user private workspace items like sticky notes, personal tasks, and pinned items")
public class WorkspaceController {

    private final WorkspaceService workspaceService;

    // Sticky Notes Endpoints
    @GetMapping("/sticky-notes")
    @Operation(summary = "Get all sticky notes for the authenticated user")
    public ResponseEntity<List<StickyNoteDto>> getAllStickyNotes() {
        return ResponseEntity.ok(workspaceService.getAllStickyNotes());
    }

    @PostMapping("/sticky-notes")
    @Operation(summary = "Create a new sticky note")
    public ResponseEntity<StickyNoteDto> createStickyNote(@Valid @RequestBody StickyNoteDto dto) {
        return new ResponseEntity<>(workspaceService.createStickyNote(dto), HttpStatus.CREATED);
    }

    @PutMapping("/sticky-notes/{id}")
    @Operation(summary = "Update an existing sticky note")
    public ResponseEntity<StickyNoteDto> updateStickyNote(@PathVariable Long id, @Valid @RequestBody StickyNoteDto dto) {
        return ResponseEntity.ok(workspaceService.updateStickyNote(id, dto));
    }

    @DeleteMapping("/sticky-notes/{id}")
    @Operation(summary = "Delete a sticky note")
    public ResponseEntity<Void> deleteStickyNote(@PathVariable Long id) {
        workspaceService.deleteStickyNote(id);
        return ResponseEntity.noContent().build();
    }

    // Personal Tasks Endpoints
    @GetMapping("/todos")
    @Operation(summary = "Get all personal tasks for the authenticated user")
    public ResponseEntity<List<PersonalTaskDto>> getAllPersonalTasks() {
        return ResponseEntity.ok(workspaceService.getAllPersonalTasks());
    }

    @PostMapping("/todos")
    @Operation(summary = "Create a new personal task")
    public ResponseEntity<PersonalTaskDto> createPersonalTask(@Valid @RequestBody PersonalTaskDto dto) {
        return new ResponseEntity<>(workspaceService.createPersonalTask(dto), HttpStatus.CREATED);
    }

    @PutMapping("/todos/{id}")
    @Operation(summary = "Update an existing personal task")
    public ResponseEntity<PersonalTaskDto> updatePersonalTask(@PathVariable Long id, @Valid @RequestBody PersonalTaskDto dto) {
        return ResponseEntity.ok(workspaceService.updatePersonalTask(id, dto));
    }

    @DeleteMapping("/todos/{id}")
    @Operation(summary = "Delete a personal task")
    public ResponseEntity<Void> deletePersonalTask(@PathVariable Long id) {
        workspaceService.deletePersonalTask(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/todos/reorder")
    @Operation(summary = "Reorder personal tasks")
    public ResponseEntity<Void> reorderPersonalTasks(@RequestBody java.util.List<Long> taskIds) {
        workspaceService.reorderPersonalTasks(taskIds);
        return ResponseEntity.ok().build();
    }

    // Pinned Items Endpoints
    @GetMapping("/pinned-items")
    @Operation(summary = "Get all pinned items for the authenticated user")
    public ResponseEntity<List<PinnedItemDto>> getAllPinnedItems() {
        return ResponseEntity.ok(workspaceService.getAllPinnedItems());
    }

    @PostMapping("/pinned-items")
    @Operation(summary = "Pin a new item")
    public ResponseEntity<PinnedItemDto> createPinnedItem(@Valid @RequestBody PinnedItemDto dto) {
        return new ResponseEntity<>(workspaceService.createPinnedItem(dto), HttpStatus.CREATED);
    }

    @DeleteMapping("/pinned-items/{id}")
    @Operation(summary = "Unpin an item")
    public ResponseEntity<Void> deletePinnedItem(@PathVariable Long id) {
        workspaceService.deletePinnedItem(id);
        return ResponseEntity.noContent().build();
    }
}


