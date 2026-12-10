package fr.upec.cefisi.audit;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "audit_log")
public class AuditLog {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_audit")
	private Integer id;

	@Column(nullable = false)
	private String actor;

	@Column(nullable = false, length = 50)
	private String action;

	@Column(name = "target_type", nullable = false, length = 50)
	private String targetType;

	@Column(name = "target_id", nullable = false, length = 50)
	private String targetId;

	@Column(columnDefinition = "TEXT")
	private String detail;

	@Column(name = "before_value", columnDefinition = "TEXT")
	private String beforeValue;

	@Column(name = "after_value", columnDefinition = "TEXT")
	private String afterValue;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt = LocalDateTime.now();

	protected AuditLog() {
	}

	public AuditLog(String actor, String action, String targetType, String targetId, String detail) {
		this.actor = actor;
		this.action = action;
		this.targetType = targetType;
		this.targetId = targetId;
		this.detail = detail;
	}

	public AuditLog(String actor, String action, String targetType, String targetId, String detail, String beforeValue,
			String afterValue) {
		this(actor, action, targetType, targetId, detail);
		this.beforeValue = beforeValue;
		this.afterValue = afterValue;
	}

	public Integer getId() {
		return id;
	}

	public String getActor() {
		return actor;
	}

	public String getAction() {
		return action;
	}

	public String getTargetType() {
		return targetType;
	}

	public String getTargetId() {
		return targetId;
	}

	public String getDetail() {
		return detail;
	}

	public String getBeforeValue() {
		return beforeValue;
	}

	public String getAfterValue() {
		return afterValue;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
}
