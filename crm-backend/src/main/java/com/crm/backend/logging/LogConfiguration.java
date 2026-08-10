package com.crm.backend.logging;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Spring configuration class to enable task scheduling for background log flushing.
 */
@Configuration
@EnableScheduling
public class LogConfiguration {
}


