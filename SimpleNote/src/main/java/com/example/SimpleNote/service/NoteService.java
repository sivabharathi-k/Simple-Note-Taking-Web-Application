package com.example.SimpleNote.service;

import com.example.SimpleNote.model.Note;
import com.example.SimpleNote.repository.NoteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class NoteService {
    
    @Autowired
    private NoteRepository noteRepository;
    
    public List<Note> getAllNotes() {
        return noteRepository.findAll();
    }
    
    public List<Note> getNotesByUserId(Long userId) {
        return noteRepository.findByUserIdOrderByIsPinnedDescCreatedAtDesc(userId);
    }
    
    public List<Note> getNotesByUserIdOrderByCategory(Long userId) {
        return noteRepository.findByUserIdOrderByCategoryAscCreatedAtDesc(userId);
    }
    
    public List<Note> getFavoriteNotes(Long userId) {
        return noteRepository.findByUserIdAndIsFavoriteOrderByCreatedAtDesc(userId, true);
    }
    
    public List<Note> searchNotes(Long userId, String keyword) {
        return noteRepository.searchNotes(userId, keyword);
    }
    
    public Optional<Note> getNoteById(Long id) {
        return noteRepository.findById(id);
    }
    
    public Note saveNote(Note note) {
        return noteRepository.save(note);
    }
    
    public void deleteNote(Long id) {
        noteRepository.deleteById(id);
    }
}