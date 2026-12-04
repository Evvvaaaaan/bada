package com.hgu.bada;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling // 공공데이터 30분 주기 수집 (TideSyncScheduler)
public class BadaApplication {

	public static void main(String[] args) {
		SpringApplication.run(BadaApplication.class, args);
	}

}
