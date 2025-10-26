package com.example.SimpleNote.controller;

import com.example.SimpleNote.model.Note;
import com.example.SimpleNote.model.User;
import com.example.SimpleNote.service.NoteService;
import com.example.SimpleNote.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api")
public class ApiController {

    @Autowired
    private NoteService noteService;
    
    @Autowired
    private UserService userService;

    // User endpoints
    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PostMapping("/users")
    public User createUser(@RequestBody User user) {
        return userService.saveUser(user);
    }

    // Note endpoints
    @GetMapping("/users/{userId}/notes")
    public List<Note> getUserNotes(@PathVariable Long userId) {
        return noteService.getNotesByUserId(userId);
    }

    @PostMapping("/users/{userId}/notes")
    public Note createNote(@PathVariable Long userId, @RequestBody Note note) {
        note.setUserId(userId);
        return noteService.saveNote(note);
    }

    @PutMapping("/notes/{id}")
    public ResponseEntity<Note> updateNote(@PathVariable Long id, @RequestBody Note noteUpdate) {
        Optional<Note> existingNote = noteService.getNoteById(id);
        if (existingNote.isPresent()) {
            Note note = existingNote.get();
            note.setTitle(noteUpdate.getTitle());
            note.setContent(noteUpdate.getContent());
            note.setCategory(noteUpdate.getCategory());
            return ResponseEntity.ok(noteService.saveNote(note));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/notes/{id}")
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        noteService.deleteNote(id);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/users/{userId}/notes/search")
    public List<Note> searchNotes(@PathVariable Long userId, @RequestParam String query) {
        return noteService.searchNotes(userId, query);
    }
    
    @GetMapping("/users/{userId}/notes/category-sorted")
    public List<Note> getNotesByCategoryOrder(@PathVariable Long userId) {
        return noteService.getNotesByUserIdOrderByCategory(userId);
    }
    
    @GetMapping("/users/{userId}/notes/favorites")
    public List<Note> getFavoriteNotes(@PathVariable Long userId) {
        return noteService.getFavoriteNotes(userId);
    }
    
    @PutMapping("/notes/{id}/pin")
    public ResponseEntity<Note> togglePin(@PathVariable Long id) {
        Optional<Note> existingNote = noteService.getNoteById(id);
        if (existingNote.isPresent()) {
            Note note = existingNote.get();
            note.setIsPinned(!note.getIsPinned());
            return ResponseEntity.ok(noteService.saveNote(note));
        }
        return ResponseEntity.notFound().build();
    }
    
    @PutMapping("/notes/{id}/favorite")
    public ResponseEntity<Note> toggleFavorite(@PathVariable Long id) {
        Optional<Note> existingNote = noteService.getNoteById(id);
        if (existingNote.isPresent()) {
            Note note = existingNote.get();
            note.setIsFavorite(!note.getIsFavorite());
            return ResponseEntity.ok(noteService.saveNote(note));
        }
        return ResponseEntity.notFound().build();
    }
}