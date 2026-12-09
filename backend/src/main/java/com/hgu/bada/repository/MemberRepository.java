package com.hgu.bada.repository;

import com.hgu.bada.entity.AuthProvider;
import com.hgu.bada.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MemberRepository extends JpaRepository<Member, Long> {

    Optional<Member> findByUsername(String username);

    Optional<Member> findByProviderAndProviderId(AuthProvider provider, String providerId);
}
