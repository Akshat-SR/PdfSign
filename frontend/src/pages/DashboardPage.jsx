import { useEffect, useMemo, useState } from "react";
import DocumentList from "../components/DocumentList";
import DocumentWorkspace from "../components/DocumentWorkspace";
import TopBar from "../components/TopBar";
import UploadForm from "../components/UploadForm";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../lib/api";

function DashboardPage() {
  const { token, user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [signatures, setSignatures] = useState([]);
  const [auditEntries, setAuditEntries] = useState([]);
  const [filter, setFilter] = useState("");
  const [coordinateHint, setCoordinateHint] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [loadingDocument, setLoadingDocument] = useState(false);
  const [creatingSignature, setCreatingSignature] = useState(false);
  const [finalizingSignature, setFinalizingSignature] = useState(false);
  const [sharingLink, setSharingLink] = useState(false);
  const [shareResult, setShareResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadDocumentWorkspace(selectedId);
    }
  }, [selectedId]);

  const filteredDocuments = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) {
      return documents;
    }
    return documents.filter((document) => {
      return (
        document.title.toLowerCase().includes(query) ||
        document.status.toLowerCase().includes(query) ||
        document.originalFilename.toLowerCase().includes(query)
      );
    });
  }, [documents, filter]);

  async function loadDocuments() {
    try {
      setError("");
      const response = await apiRequest("/api/docs", { token });
      setDocuments(response);
      if (response.length > 0) {
        setSelectedId((current) => current ?? response[0].id);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadDocumentWorkspace(documentId) {
    try {
      setLoadingDocument(true);
      setShareResult(null);
      const [documentResponse, signaturesResponse, auditResponse] = await Promise.all([
        apiRequest(`/api/docs/${documentId}`, { token }),
        apiRequest(`/api/signatures/${documentId}`, { token }),
        apiRequest(`/api/audit/${documentId}`, { token }),
      ]);
      setSelectedDocument(documentResponse);
      setSignatures(signaturesResponse);
      setAuditEntries(auditResponse);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingDocument(false);
    }
  }

  async function handleUpload({ title, file }) {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    try {
      setUploading(true);
      setError("");
      await apiRequest("/api/docs/upload", {
        method: "POST",
        body: formData,
        token,
        isFormData: true,
      });
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  async function handleCreateSignature(form) {
    if (!selectedDocument) {
      return;
    }
    try {
      setCreatingSignature(true);
      setError("");
      await apiRequest("/api/signatures", {
        method: "POST",
        token,
        body: {
          documentId: selectedDocument.id,
          signerName: form.signerName,
          signerEmail: form.signerEmail,
          x: form.x,
          y: form.y,
          pageNumber: form.pageNumber,
        },
      });
      setCoordinateHint(null);
      await loadDocumentWorkspace(selectedDocument.id);
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreatingSignature(false);
    }
  }

  async function handleFinalizeSignature(payload) {
    try {
      setFinalizingSignature(true);
      setError("");
      await apiRequest("/api/signatures/finalize", {
        method: "POST",
        token,
        body: payload,
      });
      await loadDocumentWorkspace(selectedDocument.id);
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setFinalizingSignature(false);
    }
  }

  async function handleShareLink({ signatureId, recipientEmail }) {
    try {
      setSharingLink(true);
      setError("");
      const response = await apiRequest("/api/signatures/share", {
        method: "POST",
        token,
        body: {
          documentId: selectedDocument.id,
          signatureId,
          recipientEmail,
        },
      });
      setShareResult(response);
      await loadDocumentWorkspace(selectedDocument.id);
    } catch (err) {
      setError(err.message);
    } finally {
      setSharingLink(false);
    }
  }

  return (
    <div className="min-h-screen px-4 py-5 text-slate-100 lg:px-6">
      <div className="mx-auto max-w-[1800px] space-y-5">
        <TopBar filter={filter} onFilterChange={setFilter} />
        {error ? (
          <div className="rounded-[1.5rem] border border-rose-500/20 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
            {error}
          </div>
        ) : null}
        <div className="grid gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <aside className="space-y-5">
            <UploadForm onSubmit={handleUpload} submitting={uploading} />
            <section className="glass-panel rounded-[2rem] p-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">Documents</h2>
                  <p className="text-sm text-slate-400">{filteredDocuments.length} visible</p>
                </div>
              </div>
              <DocumentList documents={filteredDocuments} selectedId={selectedId} onSelect={setSelectedId} />
            </section>
          </aside>
          <main>
            {loadingDocument ? (
              <div className="glass-panel rounded-[2rem] p-8 text-sm text-slate-400">Loading document workspace...</div>
            ) : (
              <DocumentWorkspace
                document={selectedDocument}
                signatures={signatures}
                auditEntries={auditEntries}
                coordinateHint={coordinateHint}
                onCoordinateSelect={setCoordinateHint}
                onCreateSignature={handleCreateSignature}
                creatingSignature={creatingSignature}
                onFinalizeSignature={handleFinalizeSignature}
                finalizingSignature={finalizingSignature}
                onShareLink={handleShareLink}
                sharingLink={sharingLink}
                currentUser={user}
                shareResult={shareResult}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;

