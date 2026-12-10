package fr.upec.cefisi.training;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface FolderRepository extends JpaRepository<Folder, Integer> {

	List<Folder> findAllByOrderByNameAsc();

	List<Folder> findByCreatorIdOrderByNameAsc(Integer creatorId);

	List<Folder> findByParentIdOrderByNameAsc(Integer parentId);

	@Query("select distinct f.training from Folder f where f.creatorId = :userId order by f.training.title")
	List<Training> trainingsOf(@Param("userId") Integer userId);
}
