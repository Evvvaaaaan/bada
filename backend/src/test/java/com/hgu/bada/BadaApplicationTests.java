package com.hgu.bada;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("local") // 로컬 전용 JWT 비밀키를 쓴다
class BadaApplicationTests {

	@Test
	void contextLoads() {
	}

}
