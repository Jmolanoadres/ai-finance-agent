CREATE TABLE `auditLogs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`actionType` enum('gate_attempt','gate_blocked','risk_detected','evidence_submitted','certification_evaluated') NOT NULL,
	`severity` enum('info','warning','critical') DEFAULT 'info',
	`description` text,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance'),
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `certifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`certificationLevel` enum('level_1','level_2','level_3','level_4','level_5') NOT NULL,
	`status` enum('pending','passed','failed') DEFAULT 'pending',
	`score` int,
	`rubricScores` json,
	`evaluatedAt` timestamp,
	`validUntil` timestamp,
	`evaluatorNotes` text,
	CONSTRAINT `certifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `chatMessages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`sessionId` int NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `chatMessages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evidenceRegistry` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance') NOT NULL,
	`evidenceType` enum('configuration','screenshot','result','document','kpi_metric') NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`fileUrl` varchar(512),
	`metadata` json,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `evidenceRegistry_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gateCompletions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`gateId` int NOT NULL,
	`completedAt` timestamp NOT NULL DEFAULT (now()),
	`evidenceIds` json,
	`validationNotes` text,
	CONSTRAINT `gateCompletions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `gates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance') NOT NULL,
	`gateNumber` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`description` text,
	`validationCriteria` json,
	`requiredEvidence` json,
	CONSTRAINT `gates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `kpiMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance'),
	`metricType` enum('dso','dpo','close_days','touchless_ap_percent') NOT NULL,
	`baselineValue` int,
	`currentValue` int,
	`targetValue` int,
	`unit` varchar(50),
	`recordedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `kpiMetrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `phaseProgress` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance') NOT NULL,
	`status` enum('not_started','in_progress','completed','blocked') DEFAULT 'not_started',
	`gatesCompleted` int DEFAULT 0,
	`gatesTotal` int DEFAULT 0,
	`startedAt` timestamp,
	`completedAt` timestamp,
	CONSTRAINT `phaseProgress_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`endedAt` timestamp,
	`mode` enum('training','implementation','audit','certification') NOT NULL,
	`phase` enum('strategy','foundation','ar','ap','gl','integration','governance') NOT NULL,
	CONSTRAINT `sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `financeRole` enum('practitioner','specialist','lead','architect','finance_ia_owner') DEFAULT 'practitioner';--> statement-breakpoint
ALTER TABLE `users` ADD `certificationLevel` enum('none','level_1','level_2','level_3','level_4','level_5') DEFAULT 'none';--> statement-breakpoint
ALTER TABLE `users` ADD `currentMode` enum('training','implementation','audit','certification') DEFAULT 'training';--> statement-breakpoint
ALTER TABLE `users` ADD `currentPhase` enum('strategy','foundation','ar','ap','gl','integration','governance') DEFAULT 'strategy';