package com.crm.backend.note.controller;

import com.crm.backend.note.dto.NoteRequestDto;
import com.crm.backend.note.dto.NoteResponseDto;
import com.crm.backend.note.service.NoteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/api/notes")
@RequiredArgsConstructor
@Tag(name = "Notes", description = "Notes & Comments Management API")
public class NoteController {

    private final NoteService noteService;

    @PostMapping
    @Operation(summary = "Add a new note to an entity")
    public ResponseEntity<NoteResponseDto> createNote(@Valid @RequestBody NoteRequestDto requestDto) {
        return new ResponseEntity<>(noteService.createNote(requestDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Edit an existing note")
    public ResponseEntity<NoteResponseDto> updateNote(@PathVariable Long id, @Valid @RequestBody NoteRequestDto requestDto) {
        return ResponseEntity.ok(noteService.updateNote(id, requestDto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a note")
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/pin")
    @Operation(summary = "Pin or unpin a note")
    public ResponseEntity<NoteResponseDto> pinNote(@PathVariable Long id, @RequestParam boolean isPinned) {
        return ResponseEntity.ok(noteService.pinNote(id, isPinned));
    }

    @GetMapping("/entity/{entityType}/{entityId}")
    @Operation(summary = "Get all notes for a specific entity")
    public ResponseEntity<List<NoteResponseDto>> getNotesByEntity(
            @PathVariable String entityType,
            @PathVariable Long entityId) {
        return ResponseEntity.ok(noteService.getNotesByEntity(entityType, entityId));
    }
}


