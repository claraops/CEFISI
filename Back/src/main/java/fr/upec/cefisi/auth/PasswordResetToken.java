package fr.upec.cefisi.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/** Only the SHA-256 of the token is stored: a database leak does not give working reset links. */
@Entity
@Table(name = "password_reset_token")
public class PasswordResetToken {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_token")
	private Integer id;

	@Column(name = "token_hash", nullable = false, unique = true, length = 64)
	private String tokenHash;

	@Column(name = "expires_at", nullable = false)
	private LocalDateTime expiresAt;

	@Column(name = "used_at")
	private LocalDateTime usedAt;

	@ManyToOne(fetch = FetchType.EAGER, optional = false)
	@JoinColumn(name = "id_user")
	private AppUser user;

	protected PasswordResetToken() {
	}

	public PasswordResetToken(String tokenHash, LocalDateTime expiresAt, AppUser user) {
		this.tokenHash = tokenHash;
		this.expiresAt = expiresAt;
		this.user = user;
	}

	public boolean isUsable(LocalDateTime now) {
		return usedAt == null && expiresAt.isAfter(now);
	}

	public void markUsed(LocalDateTime now) {
		this.usedAt = now;
	}

	public AppUser getUser() {
		return user;
	}
}
