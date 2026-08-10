package com.crm.backend.workspace.service;

import com.crm.backend.auth.entity.User;
import com.crm.backend.auth.repository.UserRepository;
import com.crm.backend.workspace.dto.PersonalTaskDto;
import com.crm.backend.workspace.dto.PinnedItemDto;
import com.crm.backend.workspace.dto.StickyNoteDto;
import com.crm.backend.workspace.entity.PersonalTask;
import com.crm.backend.workspace.entity.PinnedItem;
import com.crm.backend.workspace.entity.StickyNote;
import com.crm.backend.workspace.mapper.WorkspaceMapper;
import com.crm.backend.workspace.repository.PersonalTaskRepository;
import com.crm.backend.workspace.repository.PinnedItemRepository;
import com.crm.backend.workspace.repository.StickyNoteRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class WorkspaceServiceImpl implements WorkspaceService {

    private final StickyNoteRepository stickyNoteRepository;
    private final PersonalTaskRepository personalTaskRepository;
    private final PinnedItemRepository pinnedItemRepository;
    private final WorkspaceMapper mapper;
    private final UserRepository userRepository;

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null || authentication.getName().equals("anonymousUser")) {
            throw new SecurityException("No authenticated user found");
        }
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new SecurityException("User not found"));
    }

    @Override
    @Transactional
    public StickyNoteDto createStickyNote(StickyNoteDto dto) {
        User user = getCurrentUser();
        StickyNote entity = mapper.toStickyNoteEntity(dto);
        entity.setUserId(user.getId());
        return mapper.toStickyNoteDto(stickyNoteRepository.save(entity));
    }

    @Override
    @Transactional
    public StickyNoteDto updateStickyNote(Long id, StickyNoteDto dto) {
        User user = getCurrentUser();
        StickyNote entity = stickyNoteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("StickyNote not found"));
        
        if (!entity.getUserId().equals(user.getId())) {
            throw new SecurityException("Access denied");
        }

        entity.setTitle(dto.getTitle());
        entity.setContent(dto.getContent());
        entity.setColor(dto.getColor());
        entity.setPositionX(dto.getPositionX());
        entity.setPositionY(dto.getPositionY());
        entity.setWidth(dto.getWidth());
        entity.setHeight(dto.getHeight());
        entity.setIsPinned(dto.getIsPinned());
        entity.setIsArchived(dto.getIsArchived());
        entity.setReminderAt(dto.getReminderAt());

        return mapper.toStickyNoteDto(stickyNoteRepository.save(entity));
    }

    @Override
    @Transactional
    public void deleteStickyNote(Long id) {
        User user = getCurrentUser();
        StickyNote entity = stickyNoteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("StickyNote not found"));
        
        if (!entity.getUserId().equals(user.getId())) {
            throw new SecurityException("Access denied");
        }
        stickyNoteRepository.delete(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StickyNoteDto> getAllStickyNotes() {
        User user = getCurrentUser();
        return stickyNoteRepository.findAllByUserId(user.getId()).stream()
                .map(mapper::toStickyNoteDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public PersonalTaskDto createPersonalTask(PersonalTaskDto dto) {
        User user = getCurrentUser();
        PersonalTask entity = mapper.toPersonalTaskEntity(dto);
        entity.setUserId(user.getId());
        return mapper.toPersonalTaskDto(personalTaskRepository.save(entity));
    }

    @Override
    @Transactional
    public PersonalTaskDto updatePersonalTask(Long id, PersonalTaskDto dto) {
        User user = getCurrentUser();
        PersonalTask entity = personalTaskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("PersonalTask not found"));
        
        if (!entity.getUserId().equals(user.getId())) {
            throw new SecurityException("Access denied");
        }

        entity.setTitle(dto.getTitle());
        entity.setDescription(dto.getDescription());
        entity.setPriority(dto.getPriority());
        entity.setStatus(dto.getStatus());
        entity.setDueDate(dto.getDueDate());

        return mapper.toPersonalTaskDto(personalTaskRepository.save(entity));
    }

    @Override
    @Transactional
    public void deletePersonalTask(Long id) {
        User user = getCurrentUser();
        PersonalTask entity = personalTaskRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("PersonalTask not found"));
        
        if (!entity.getUserId().equals(user.getId())) {
            throw new SecurityException("Access denied");
        }
        personalTaskRepository.delete(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PersonalTaskDto> getAllPersonalTasks() {
        User user = getCurrentUser();
        return personalTaskRepository.findAllByUserIdOrderByOrderIndexAscCreatedAtDesc(user.getId()).stream()
                .map(mapper::toPersonalTaskDto)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void reorderPersonalTasks(List<Long> taskIds) {
        User user = getCurrentUser();
        List<PersonalTask> tasks = personalTaskRepository.findAllByUserIdOrderByOrderIndexAscCreatedAtDesc(user.getId());
        
        for (int i = 0; i < taskIds.size(); i++) {
            Long id = taskIds.get(i);
            tasks.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst()
                .ifPresent(t -> t.setOrderIndex(taskIds.indexOf(id)));
        }
        personalTaskRepository.saveAll(tasks);
    }

    @Override
    @Transactional
    public PinnedItemDto createPinnedItem(PinnedItemDto dto) {
        User user = getCurrentUser();
        PinnedItem entity = mapper.toPinnedItemEntity(dto);
        entity.setUserId(user.getId());
        return mapper.toPinnedItemDto(pinnedItemRepository.save(entity));
    }

    @Override
    @Transactional
    public void deletePinnedItem(Long id) {
        User user = getCurrentUser();
        PinnedItem entity = pinnedItemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("PinnedItem not found"));
        
        if (!entity.getUserId().equals(user.getId())) {
            throw new SecurityException("Access denied");
        }
        pinnedItemRepository.delete(entity);
    }

    @Override
    @Transactional(readOnly = true)
    public List<PinnedItemDto> getAllPinnedItems() {
        User user = getCurrentUser();
        return pinnedItemRepository.findAllByUserId(user.getId()).stream()
                .map(mapper::toPinnedItemDto)
                .collect(Collectors.toList());
    }
}



