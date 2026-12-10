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

@Entity
@Table(name = "login_log")
public class LoginLog {

	public static final String SUCCESS = "SUCCESS";
	public static final String FAILURE = "FAILURE";
	public static final String UNLOCK = "UNLOCK";

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_log")
	private Integer id;

	@Column(name = "ip_address", nullable = false, length = 45)
	private String ipAddress;

	@Column(name = "logged_at", nullable = false)
	private LocalDateTime loggedAt;

	@Column(nullable = false, length = 20)
	private String result;

	/** True on the failure that triggered a lockout. */
	@Column(nullable = false)
	private boolean blocked;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "id_user")
	private AppUser user;

	protected LoginLog() {
	}

	public LoginLog(String ipAddress, LocalDateTime loggedAt, String result, boolean blocked, AppUser user) {
		this.ipAddress = ipAddress;
		this.loggedAt = loggedAt;
		this.result = result;
		this.blocked = blocked;
		this.user = user;
	}

	public String getIpAddress() {
		return ipAddress;
	}

	public AppUser getUser() {
		return user;
	}

	public LocalDateTime getLoggedAt() {
		return loggedAt;
	}

	public String getResult() {
		return result;
	}

	public boolean isBlocked() {
		return blocked;
	}
}
