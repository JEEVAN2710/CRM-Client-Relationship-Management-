package com.crm.backend.workspace.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "pinned_items")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PinnedItem extends com.crm.backend.common.BaseEntity {
@Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String entityType;

    @Column(nullable = false)
    private Long entityId;
}


