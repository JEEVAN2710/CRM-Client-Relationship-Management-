package com.crm.backend.workspace.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sticky_notes")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StickyNote extends com.crm.backend.common.BaseEntity {
@Column(nullable = false)
    private Long userId;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String color;

    private Integer positionX;
    private Integer positionY;
    private Integer width;
    private Integer height;

    private Boolean isPinned;
    private Boolean isArchived;
    private LocalDateTime reminderAt;
}


