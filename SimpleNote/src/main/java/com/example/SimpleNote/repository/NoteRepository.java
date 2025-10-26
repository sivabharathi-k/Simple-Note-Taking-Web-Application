package com.example.SimpleNote.repository;

import com.example.SimpleNote.model.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {
    
    List<Note> findByUserIdOrderByIsPinnedDescCreatedAtDesc(Long userId);
    
    List<Note> findByUserIdOrderByCategoryAscCreatedAtDesc(Long userId);
    
    List<Note> findByUserIdAndIsFavoriteOrderByCreatedAtDesc(Long userId, Boolean isFavorite);
    
    @Query("SELECT n FROM Note n WHERE n.userId = :userId AND (n.title LIKE %:keyword% OR n.content LIKE %:keyword%) ORDER BY n.isPinned DESC, n.createdAt DESC")
    List<Note> searchNotes(@Param("userId") Long userId, @Param("keyword") String keyword);
}