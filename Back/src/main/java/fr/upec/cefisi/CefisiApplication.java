package fr.upec.cefisi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CefisiApplication {

	public static void main(String[] args) {
		SpringApplication.run(CefisiApplication.class, args);
	}

}
