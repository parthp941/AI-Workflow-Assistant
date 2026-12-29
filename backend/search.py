from langchain_chroma import Chroma
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

# turns text into numbers based on meaning, runs locally so no api key
embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
store = Chroma(
    collection_name="notes", embedding_function=embeddings, persist_directory="chroma_db"
)
# cuts long notes into smaller pieces
splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=50)


def remove_note(note_id):
    store.delete(where={"note_id": note_id})


def index_note(note):
    # clear the old copy first so editing a note doesnt leave duplicates
    remove_note(note["id"])
    chunks = splitter.split_text(note["content"])
    store.add_texts(
        texts=[f"{note['subject']} {note['topic'] or ''}: {chunk}" for chunk in chunks],
        # the id links each piece back to the note in postgres
        metadatas=[{"note_id": note["id"]} for chunk in chunks],
    )


def find_notes(question):
    # finds the 3 closest pieces by meaning, not exact words
    results = store.similarity_search(question, k=3)
    return "\n\n".join(result.page_content for result in results)
