package fr.upec.cefisi.setting;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "setting")
public class Setting {

	@Id
	@Column(name = "setting_key", length = 100)
	private String key;

	@Column(name = "setting_value", nullable = false, columnDefinition = "TEXT")
	private String value;

	protected Setting() {
	}

	public Setting(String key, String value) {
		this.key = key;
		this.value = value;
	}

	public String getKey() {
		return key;
	}

	public String getValue() {
		return value;
	}
}
