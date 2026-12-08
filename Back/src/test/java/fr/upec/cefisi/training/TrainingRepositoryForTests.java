package fr.upec.cefisi.training;

import org.springframework.data.jpa.repository.JpaRepository;

/** Test-only access to the training table (the real catalogue repository comes with its own ticket). */
interface TrainingRepositoryForTests extends JpaRepository<Training, Integer> {
}
