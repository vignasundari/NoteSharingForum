import { useState, useEffect } from "react";
import { useAuth, AuthProvider } from "./AuthContext";
import { db } from "./firebase";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
} from "firebase/firestore";
import "./App.css";

function App() {
  const { user, login, logout } = useAuth();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState(null);
  const [notes, setNotes] = useState([]);
  const [editId, setEditId] = useState(null);
  const [hasUserUploadedNotes, setHasUserUploadedNotes] = useState(false); // New state variable

  const notesRef = collection(db, "notes");

  // Fetch all notes from Firestore and check if the current user has uploaded any
  const fetchNotes = async () => {
    const snapshot = await getDocs(notesRef);
    const allNotes = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    setNotes(allNotes);

    // Check if any of the fetched notes belong to the current user
    if (user) {
      const userHasNotes = allNotes.some(note => note.owner === user.uid);
      setHasUserUploadedNotes(userHasNotes);
    } else {
      setHasUserUploadedNotes(false);
    }
  };

  useEffect(() => {
    // Only fetch notes once the user is authenticated
    if (user) {
      fetchNotes();
    }
  }, [user]); // Re-run effect when the user state changes

  // Convert file to Base64 and upload/update the note
  const uploadNote = async () => {
    if (!user) {
      alert("You must be logged in to upload a note.");
      return;
    }
    if (!title.trim() || !subject.trim()) {
      alert("Please enter both a title and subject.");
      return;
    }
    if (!editId && !file) {
      alert("Please select a file to upload.");
      return;
    }

    let fileData = {};

    try {
      if (file && file instanceof File) {
        // Convert the new file to a Base64 string
        const base64 = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });

        fileData = {
          fileName: file.name,
          fileContent: base64, // Storing the file content as Base64
        };
      } else if (editId) {
        // Keep old file for edits where no new file is selected
        const noteToEdit = notes.find(note => note.id === editId);
        fileData = {
          fileName: noteToEdit?.fileName || "",
          fileContent: noteToEdit?.fileContent || "",
        };
      } else {
        alert("Please select a file to upload.");
        return;
      }

      const noteData = {
        title: title.trim(),
        subject: subject.trim(),
        ...fileData,
        uploader: user.displayName || "Unknown User",
        owner: user.uid,
      };

      if (editId) {
        const noteDoc = doc(db, "notes", editId);
        await updateDoc(noteDoc, noteData);
        setEditId(null);
      } else {
        await addDoc(notesRef, noteData);
        setHasUserUploadedNotes(true); // Set to true after a new upload
      }

      setTitle("");
      setSubject("");
      setFile(null);
      document.getElementById("fileInput").value = "";
      fetchNotes();

    } catch (error) {
      console.error("Error uploading note:", error);
      alert("There was an error uploading the note. Please try again.");
    }
  };

  // Delete note
  const deleteNote = async (id) => {
    await deleteDoc(doc(db, "notes", id));
    fetchNotes(); // Re-fetch notes to update the list and the `hasUserUploadedNotes` state
  };

  // Handle edit
  const handleEdit = (note) => {
    setTitle(note.title);
    setSubject(note.subject);
    setFile(null); // Resetting file input for a new upload
    setEditId(note.id);
  };

  // Function to create a download link from Base64
  const createDownloadLink = (base64String, fileName) => {
    if (!base64String) return null;

    return (
      <a
        href={base64String}
        download={fileName}
        target="_blank"
        rel="noopener noreferrer"
      >
        📥 {fileName}
      </a>
    );
  };

  return (
    <div className="App">
      <h1>📚 Student Notes Sharing</h1>
      {user ? (
        <>
          <p>Welcome, {user.displayName}</p>
          <button onClick={logout}>Logout</button>

          <div className="form">
            <input
              type="text"
              placeholder="Note Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <input
              type="text"
              placeholder="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
            <input
              id="fileInput"
              type="file"
              onChange={(e) => setFile(e.target.files[0])}
            />
            <button onClick={uploadNote}>
              {editId ? "Update Note" : "Upload Note"}
            </button>
          </div>

          {hasUserUploadedNotes && (
            <>
              <h2>📄 All Notes</h2>
              {notes.map((note) => (
                <div className="note" key={note.id}>
                  <h3>{note.title}</h3>
                  <p><strong>Subject:</strong> {note.subject}</p>
                  <p><strong>By:</strong> {note.uploader}</p>
                  {createDownloadLink(note.fileContent, note.fileName)}
                  {note.owner === user.uid && (
                    <>
                      <button onClick={() => handleEdit(note)}>✏️ Edit</button>
                      <button onClick={() => deleteNote(note.id)}>🗑️ Delete</button>
                    </>
                  )}
                </div>
              ))}
            </>
          )}
        </>
      ) : (
        <button onClick={login}>Login with Google</button>
      )}
    </div>
  );
}

export default function RootApp() {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
}