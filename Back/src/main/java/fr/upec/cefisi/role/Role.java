package fr.upec.cefisi.role;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "role")
public class Role {

	/** The role that keeps full access: its permissions can never be edited. */
	public static final String SUPER_ADMIN = "SUPER_ADMIN";

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "id_role")
	private Integer id;

	@Column(nullable = false, unique = true, length = 30)
	private String label;

	@ManyToMany(fetch = FetchType.LAZY)
	@JoinTable(name = "role_permission",
			joinColumns = @JoinColumn(name = "id_role"),
			inverseJoinColumns = @JoinColumn(name = "id_permission"))
	private Set<Permission> permissions = new HashSet<>();

	protected Role() {
	}

	public Role(String label) {
		this.label = label;
	}

	public Integer getId() {
		return id;
	}

	public String getLabel() {
		return label;
	}

	public Set<Permission> getPermissions() {
		return permissions;
	}

	public boolean isEditable() {
		return !SUPER_ADMIN.equals(label);
	}
}
