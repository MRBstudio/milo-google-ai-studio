import React, { useState, useEffect } from 'react';
import { useMilo } from '../context/MiloContext.js';
import {
  listDriveFiles,
  getDriveAbout,
  getOrCreateMiloFolder,
  uploadFileToDrive,
  deleteDriveFile,
  getDriveFileContent,
  DriveFile,
  DriveAbout,
} from '../services/driveService.js';
import {
  Cloud,
  Folder,
  FileText,
  FileSpreadsheet,
  FileCode,
  Trash2,
  ExternalLink,
  RefreshCw,
  Upload,
  PlusCircle,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Search,
  HardDrive,
  Sparkles,
  Eye,
  LogOut,
  Info,
} from 'lucide-react';

export const DriveStationView: React.FC = () => {
  const {
    language,
    t,
    googleUser,
    googleToken,
    isGoogleLoading,
    signInWithGoogle,
    signOutGoogle,
    activeReservation,
    activePassport,
    drop,
    stats,
    reservations,
    kitchenTickets,
    menu,
  } = useMilo();

  const isFa = language === 'fa';

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [about, setAbout] = useState<DriveAbout | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal / Action states
  const [fileToDelete, setFileToDelete] = useState<DriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [viewingFile, setViewingFile] = useState<{ file: DriveFile; content: string } | null>(null);
  const [isReadingContent, setIsReadingContent] = useState(false);

  // New Note Modal
  const [isNewRecipeModalOpen, setIsNewRecipeModalOpen] = useState(false);
  const [recipeTitle, setRecipeTitle] = useState('');
  const [recipeContent, setRecipeContent] = useState('');
  const [isSavingRecipe, setIsSavingRecipe] = useState(false);

  // Fetch Drive Info & Files
  const loadDriveData = async () => {
    if (!googleToken) return;
    setIsLoadingFiles(true);
    setErrorMsg(null);
    try {
      const [aboutData, filesList] = await Promise.all([
        getDriveAbout().catch(() => null),
        listDriveFiles(),
      ]);
      if (aboutData) setAbout(aboutData);
      setFiles(filesList);
    } catch (err: any) {
      console.error('Failed to load drive files:', err);
      setErrorMsg(err.message || 'Failed to fetch Google Drive files.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (googleToken) {
      loadDriveData();
    }
  }, [googleToken]);

  // Flash message helper
  const notifySuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 5000);
  };

  // 1. Export Active Boarding Pass
  const handleExportBoardingPass = async () => {
    if (!googleToken) return;
    try {
      setIsLoadingFiles(true);
      const folder = await getOrCreateMiloFolder();
      
      const pass = activeReservation || reservations[0];
      if (!pass) {
        throw new Error('No active reservation or boarding pass available to archive.');
      }

      const passFileName = `MILO-BoardingPass-${pass.boardingPassSlug || pass.id}.html`;
      const passHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>MILO Residency Boarding Pass — ${pass.boardingPassSlug}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #fbf5e9; color: #1c241b; padding: 40px; }
    .card { max-width: 600px; margin: 0 auto; background: #fffdf8; border: 2px solid #1c241b; padding: 30px; border-radius: 8px; box-shadow: 6px 6px 0px #b75136; }
    .header { border-bottom: 2px solid #1c241b; padding-bottom: 15px; margin-bottom: 20px; }
    .wordmark { font-size: 28px; font-weight: 900; letter-spacing: 2px; color: #b75136; }
    .meta { font-family: monospace; font-size: 13px; color: #43543d; margin-top: 5px; }
    .section { margin: 20px 0; }
    .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #ded4b9; font-family: monospace; font-size: 14px; }
    .total { font-size: 18px; font-weight: bold; color: #1c241b; padding-top: 15px; }
    .footer { margin-top: 30px; font-size: 12px; text-align: center; color: #43543d; border-top: 1px solid #ded4b9; padding-top: 15px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div class="wordmark">MILO . CUCINA NOMADE</div>
      <div class="meta">OFFICIAL RESIDENCY BOARDING PASS & ARCHIVE RECORD</div>
    </div>
    <div class="section">
      <div class="row"><span>Pass Slug:</span><span><strong>${pass.boardingPassSlug}</strong></span></div>
      <div class="row"><span>Guest Name:</span><span>${pass.customerName}</span></div>
      <div class="row"><span>Mobile:</span><span>${pass.customerPhone}</span></div>
      <div class="row"><span>Collection Code:</span><span><strong>${pass.collectionCode}</strong></span></div>
      <div class="row"><span>Status:</span><span>${pass.status}</span></div>
      <div class="row"><span>Timestamp:</span><span>${new Date(pass.createdAt).toLocaleString()}</span></div>
    </div>
    <div class="section">
      <h3>Items Ordered</h3>
      ${pass.items.map((it) => `<div class="row"><span>${it.title_en} (${it.title_fa}) x ${it.quantity}</span><span>${(it.totalPriceToman).toLocaleString()} Toman</span></div>`).join('')}
      <div class="row total"><span>Total Amount:</span><span>${pass.totalAmountToman.toLocaleString()} Toman</span></div>
    </div>
    <div class="footer">
      Italian Soul, Iranian Taste • Archive Saved via MILO Google Drive Studio
    </div>
  </div>
</body>
</html>`;

      await uploadFileToDrive({
        name: passFileName,
        mimeType: 'text/html',
        content: passHtml,
        folderId: folder.id,
        description: `MILO Residency Boarding Pass archive for guest ${pass.customerName}`,
      });

      notifySuccess(isFa ? 'کارت ورود با موفقیت در گوگل درایو ذخیره شد.' : 'Boarding pass archived to Google Drive successfully!');
      await loadDriveData();
    } catch (err: any) {
      console.error('Export error:', err);
      setErrorMsg(err.message || 'Failed to archive boarding pass to Google Drive.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // 2. Export Passport Journal
  const handleExportPassport = async () => {
    if (!googleToken) return;
    try {
      setIsLoadingFiles(true);
      const folder = await getOrCreateMiloFolder();

      const pass = activePassport;
      const passportRecord = {
        app: 'MILO Cucina Nomade',
        recordType: 'Tasting Passport & Residency Stamps',
        exportedAt: new Date().toISOString(),
        travelerNumber: pass?.travelerNumber || 'TRAVELER-001',
        holderName: pass?.holderName || 'MILO Connoisseur',
        phone: pass?.phone || '+98 912 000 0000',
        totalStamps: pass?.stamps?.length || 0,
        stamps: pass?.stamps || [
          {
            editionId: 'tehran-pop-01',
            editionName_en: 'Tehran Pop-Up Edition 01',
            editionName_fa: 'رویداد طهران نسخه ۰۱',
            collectedAt: new Date().toISOString(),
            rarity: 'FOUNDER_EDITION',
          },
        ],
      };

      const fileName = `MILO-Passport-${passportRecord.travelerNumber}.json`;
      await uploadFileToDrive({
        name: fileName,
        mimeType: 'application/json',
        content: JSON.stringify(passportRecord, null, 2),
        folderId: folder.id,
        description: `Official MILO Archival Tasting Passport for ${passportRecord.holderName}`,
      });

      notifySuccess(isFa ? 'دفترچه گذرنامه با موفقیت در گوگل درایو ذخیره شد.' : 'Tasting Passport archived to Google Drive successfully!');
      await loadDriveData();
    } catch (err: any) {
      console.error('Export passport error:', err);
      setErrorMsg(err.message || 'Failed to archive passport to Google Drive.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // 3. Export Sales & Invariant Manifest (CSV)
  const handleExportManifest = async () => {
    if (!googleToken) return;
    try {
      setIsLoadingFiles(true);
      const folder = await getOrCreateMiloFolder();

      const headers = ['Order Ref', 'Boarding Pass', 'Customer', 'Phone', 'Items Count', 'Total Toman', 'Status', 'Created At'];
      const rows = reservations.map((r) => [
        `"${r.id}"`,
        `"${r.boardingPassSlug}"`,
        `"${r.customerName}"`,
        `"${r.customerPhone}"`,
        r.items.reduce((acc, i) => acc + i.quantity, 0),
        r.totalAmountToman,
        r.status,
        `"${new Date(r.createdAt).toISOString()}"`,
      ]);

      const csvContent = [
        `# MILO RESIDENCY DROP MANIFEST — EDITION 01`,
        `# Exported: ${new Date().toISOString()}`,
        `# Invariant Check: Capacity (${drop?.totalCapacity || 100}) = Available (${drop?.allocatedAvailable}) + Reserved (${drop?.allocatedReserved}) + Sold (${drop?.allocatedSold})`,
        headers.join(','),
        ...rows.map((r) => r.join(',')),
      ].join('\n');

      const fileName = `MILO-Manifest-Edition01-${Date.now()}.csv`;
      await uploadFileToDrive({
        name: fileName,
        mimeType: 'text/csv',
        content: csvContent,
        folderId: folder.id,
        description: 'MILO Event Manifest and Invariant Ledger Export',
      });

      notifySuccess(isFa ? 'گزارش رویداد و ممیزی با موفقیت به صورت CSV ذخیره شد.' : 'Manifest & Invariant ledger exported to Google Drive successfully!');
      await loadDriveData();
    } catch (err: any) {
      console.error('Export manifest error:', err);
      setErrorMsg(err.message || 'Failed to export manifest.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // 4. Save Custom Culinary Recipe / Prep Sheet
  const handleSaveRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleToken || !recipeTitle.trim()) return;

    setIsSavingRecipe(true);
    try {
      const folder = await getOrCreateMiloFolder();
      const fileName = `${recipeTitle.trim().replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;

      await uploadFileToDrive({
        name: fileName,
        mimeType: 'text/plain',
        content: recipeContent,
        folderId: folder.id,
        description: `MILO Culinary Prep Sheet & Recipe: ${recipeTitle}`,
      });

      notifySuccess(isFa ? 'دستور پخت در گوگل درایو ذخیره شد.' : 'Recipe / prep sheet saved to Google Drive!');
      setRecipeTitle('');
      setRecipeContent('');
      setIsNewRecipeModalOpen(false);
      await loadDriveData();
    } catch (err: any) {
      console.error('Save recipe error:', err);
      setErrorMsg(err.message || 'Failed to save recipe to Google Drive.');
    } finally {
      setIsSavingRecipe(false);
    }
  };

  // 5. Delete File (MANDATORY User Confirmation Dialog)
  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;
    setIsDeleting(true);
    try {
      await deleteDriveFile(fileToDelete.id);
      notifySuccess(isFa ? `فایل ${fileToDelete.name} با موفقیت حذف شد.` : `File "${fileToDelete.name}" was permanently deleted.`);
      setFileToDelete(null);
      await loadDriveData();
    } catch (err: any) {
      console.error('Delete error:', err);
      setErrorMsg(err.message || 'Failed to delete file from Google Drive.');
    } finally {
      setIsDeleting(false);
    }
  };

  // 6. View File Content
  const handleViewContent = async (file: DriveFile) => {
    setIsReadingContent(true);
    try {
      const content = await getDriveFileContent(file.id);
      setViewingFile({ file, content });
    } catch (err: any) {
      console.error('Read content error:', err);
      setErrorMsg(err.message || 'Failed to read file preview.');
    } finally {
      setIsReadingContent(false);
    }
  };

  // Filtered files
  const filteredFiles = files.filter((f) =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="py-12 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-10">
      {/* Header Banner */}
      <div className="border-b border-[var(--line)] pb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 font-mono-code text-xs text-[var(--rust)] tracking-widest uppercase mb-2">
            <Cloud className="w-4 h-4" />
            <span>07 / GOOGLE WORKSPACE ARCHIVAL STUDIO</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-[var(--ink)] m-0">
            {isFa ? t.drive_title : 'Google Drive Archival Studio'}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--ink)]/80 mt-2 max-w-2xl leading-relaxed font-light">
            {isFa ? t.drive_subtitle : t.drive_subtitle}
          </p>
        </div>

        {/* Google Auth Action */}
        <div>
          {!googleUser ? (
            <button
              id="google-signin-btn"
              onClick={() => signInWithGoogle()}
              disabled={isGoogleLoading}
              className="gsi-material-button shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="gsi-material-button-state"></div>
              <div className="gsi-material-button-content-wrapper">
                <div className="gsi-material-button-icon">
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                  </svg>
                </div>
                <span className="gsi-material-button-contents">
                  {isGoogleLoading ? (isFa ? 'در حال اتصال...' : 'Connecting...') : t.sign_in_google}
                </span>
              </div>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-[var(--paper)] border border-[var(--line)] p-2 rounded-lg shadow-sm font-mono-code text-xs">
              {googleUser.photoURL ? (
                <img
                  src={googleUser.photoURL}
                  alt={googleUser.displayName || 'Google User'}
                  className="w-9 h-9 rounded-full border border-[var(--line)] object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-[var(--olive)] text-[var(--cream)] flex items-center justify-center font-bold">
                  {(googleUser.displayName || googleUser.email || 'G')[0].toUpperCase()}
                </div>
              )}
              <div>
                <div className="font-semibold text-[var(--ink)] flex items-center gap-1.5">
                  <span>{googleUser.displayName || 'Google Account'}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <div className="text-[10px] text-[var(--ink)]/70">{googleUser.email}</div>
              </div>
              <button
                onClick={() => signOutGoogle()}
                title={t.sign_out_google}
                className="ml-2 p-1.5 text-[var(--rust)] hover:bg-[var(--rust)]/10 rounded transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded font-mono-code text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-300 text-rose-900 rounded font-mono-code text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-xs underline font-bold">Dismiss</button>
        </div>
      )}

      {/* Main Drive Workspace Area */}
      {!googleToken ? (
        /* Not Connected Empty State */
        <div className="bg-[var(--paper)] border border-[var(--line)] p-12 text-center rounded-xl max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-[#ded4b9] text-[var(--rust)] rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <Cloud className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl text-[var(--ink)] mb-3">
            {isFa ? 'اتصال گوگل درایو برای بایگانی میلو' : 'Connect Google Drive to Enable Cloud Archiving'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--ink)]/75 leading-relaxed mb-8 font-light max-w-md mx-auto">
            {isFa
              ? 'با اتصال حساب گوگل خود می‌توانید کارت‌های ورود رزرو شده، شناسنامه گذرنامه طعم، و دفاتر ممیزی مالی و آماده‌سازی آشپزخانه را به طور مستقیم در گوگل درایو ذخیره نمایید.'
              : 'Archive all your MILO event tokens, tasting passports, kitchen logs, and secret preparation sheets directly into your private Google Drive folder with 1-click.'}
          </p>
          <button
            onClick={() => signInWithGoogle()}
            disabled={isGoogleLoading}
            className="gsi-material-button shadow-md hover:shadow-lg transition-all cursor-pointer mx-auto"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block' }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="gsi-material-button-contents">{t.sign_in_google}</span>
            </div>
          </button>
        </div>
      ) : (
        /* Connected Dashboard */
        <div className="space-y-10">
          {/* Quick Archival Action Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono-code text-xs">
            {/* Action 1: Export Boarding Pass */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between hover:border-[var(--rust)] transition-colors shadow-sm">
              <div>
                <div className="flex items-center justify-between text-[var(--rust)] font-bold mb-2">
                  <span>01 / PASS</span>
                  <FileCheck className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base text-[var(--ink)] mb-2 font-semibold">
                  {isFa ? 'بایگانی کارت ورود' : 'Archive Boarding Pass'}
                </h3>
                <p className="text-[11px] text-[var(--ink)]/75 mb-4">
                  {isFa
                    ? 'ذخیره کارت اختصاصی رزرو با کد QR به صورت سند رسمی در درایو.'
                    : 'Generate standalone HTML receipt with QR code into your Google Drive.'}
                </p>
              </div>
              <button
                onClick={handleExportBoardingPass}
                disabled={isLoadingFiles}
                className="w-full bg-[var(--rust)] text-[var(--cream)] py-2 px-3 rounded hover:bg-[var(--ink)] transition-colors font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.drive_export_pass}</span>
              </button>
            </div>

            {/* Action 2: Export Passport */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between hover:border-[var(--olive)] transition-colors shadow-sm">
              <div>
                <div className="flex items-center justify-between text-[var(--olive)] font-bold mb-2">
                  <span>02 / PASSPORT</span>
                  <Folder className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base text-[var(--ink)] mb-2 font-semibold">
                  {isFa ? 'بایگانی گذرنامه طعم' : 'Archive Tasting Passport'}
                </h3>
                <p className="text-[11px] text-[var(--ink)]/75 mb-4">
                  {isFa
                    ? 'پشتیبان‌گیری کامل مهرهای دریافت شده و تاریخچه اقامتگاه‌های پیشین.'
                    : 'Backup your traveler number and ink stamps collection as JSON data.'}
                </p>
              </div>
              <button
                onClick={handleExportPassport}
                disabled={isLoadingFiles}
                className="w-full bg-[var(--olive)] text-[var(--cream)] py-2 px-3 rounded hover:bg-[var(--ink)] transition-colors font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{t.drive_export_passport}</span>
              </button>
            </div>

            {/* Action 3: Export Manifest */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between hover:border-[var(--gold)] transition-colors shadow-sm">
              <div>
                <div className="flex items-center justify-between text-[var(--gold)] font-bold mb-2">
                  <span>03 / MANIFEST</span>
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base text-[var(--ink)] mb-2 font-semibold">
                  {isFa ? 'خروجی ممیزی و فروش' : 'Export Invariant CSV'}
                </h3>
                <p className="text-[11px] text-[var(--ink)]/75 mb-4">
                  {isFa
                    ? 'گزارش کامل رزروها، موجودی ریاضی و ممیزی اقامتگاه در قالب اکسل/CSV.'
                    : 'Export reservations list, payments, and mathematical capacity invariant.'}
                </p>
              </div>
              <button
                onClick={handleExportManifest}
                disabled={isLoadingFiles}
                className="w-full bg-[var(--ink)] text-[var(--cream)] py-2 px-3 rounded hover:bg-[var(--olive)] transition-colors font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>{t.drive_export_manifest}</span>
              </button>
            </div>

            {/* Action 4: Create Recipe Note */}
            <div className="p-5 bg-[var(--paper)] border border-[var(--line)] flex flex-col justify-between hover:border-[var(--ink)] transition-colors shadow-sm">
              <div>
                <div className="flex items-center justify-between text-[var(--ink)] font-bold mb-2">
                  <span>04 / CULINARY</span>
                  <PlusCircle className="w-4 h-4" />
                </div>
                <h3 className="font-display text-base text-[var(--ink)] mb-2 font-semibold">
                  {isFa ? 'یادداشت کارگاه و پخت' : 'Create Prep Sheet'}
                </h3>
                <p className="text-[11px] text-[var(--ink)]/75 mb-4">
                  {isFa
                    ? 'ثبت دستورهای پخت، فرمول‌های کرم پسته و یادداشت‌های سرآشپز در درایو.'
                    : 'Write custom culinary instructions, dough timings, and tasting notes.'}
                </p>
              </div>
              <button
                onClick={() => setIsNewRecipeModalOpen(true)}
                className="w-full bg-[#ded4b9] text-[var(--ink)] border border-[var(--line)] py-2 px-3 rounded hover:bg-[var(--ink)] hover:text-[var(--cream)] transition-colors font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{t.drive_create_recipe}</span>
              </button>
            </div>
          </div>

          {/* Drive Files Explorer Table */}
          <div className="bg-[var(--paper)] border border-[var(--line)] rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 sm:p-6 bg-[#ded4b9]/50 border-b border-[var(--line)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl text-[var(--ink)] m-0 flex items-center gap-2">
                  <Folder className="w-5 h-5 text-[var(--rust)]" />
                  <span>{isFa ? 'فایل‌های اختصاصی درایو' : 'Google Drive Files & Archives'}</span>
                </h2>
                <span className="text-[11px] font-mono-code text-[var(--ink)]/70">
                  Folder: <strong>MILO Nomadic Deli Archives</strong>
                </span>
              </div>

              <div className="flex items-center gap-3">
                {/* Search input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-[var(--ink)]/50 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isFa ? 'جستجوی فایل...' : 'Filter files...'}
                    className="pl-8 pr-3 py-1.5 bg-[var(--paper)] border border-[var(--line)] rounded text-xs font-mono-code focus:outline-none focus:border-[var(--rust)] w-44 sm:w-56"
                  />
                </div>

                {/* Refresh Button */}
                <button
                  onClick={loadDriveData}
                  disabled={isLoadingFiles}
                  className="p-2 border border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)] rounded transition-colors cursor-pointer"
                  title={t.drive_refresh}
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {/* Table */}
            {isLoadingFiles && files.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono-code text-[var(--ink)]/70">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-[var(--rust)]" />
                <span>{isFa ? 'در حال بارگذاری فایل‌های درایو...' : 'Syncing with Google Drive...'}</span>
              </div>
            ) : filteredFiles.length === 0 ? (
              <div className="p-12 text-center text-xs font-mono-code text-[var(--ink)]/70">
                <HardDrive className="w-8 h-8 mx-auto mb-3 opacity-40" />
                <p>{t.drive_no_files}</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono-code text-xs">
                  <thead className="bg-[#ded4b9]/30 border-b border-[var(--line)] text-[var(--ink)]/70 text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Name</th>
                      <th className="py-3 px-4 hidden sm:table-cell">Type</th>
                      <th className="py-3 px-4 hidden md:table-cell">Modified</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {filteredFiles.map((file) => {
                      const isHtml = file.mimeType.includes('html');
                      const isJson = file.mimeType.includes('json');
                      const isCsv = file.mimeType.includes('csv');
                      const isFolder = file.mimeType.includes('folder');

                      return (
                        <tr key={file.id} className="hover:bg-[#ded4b9]/20 transition-colors">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2.5">
                              {isFolder ? (
                                <Folder className="w-4 h-4 text-[var(--gold)] shrink-0" />
                              ) : isCsv ? (
                                <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
                              ) : isJson ? (
                                <FileCode className="w-4 h-4 text-amber-600 shrink-0" />
                              ) : isHtml ? (
                                <FileText className="w-4 h-4 text-[var(--rust)] shrink-0" />
                              ) : (
                                <FileText className="w-4 h-4 text-[var(--ink)]/70 shrink-0" />
                              )}
                              <span className="font-medium text-[var(--ink)] truncate max-w-xs sm:max-w-md">
                                {file.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[var(--ink)]/70 text-[11px] hidden sm:table-cell">
                            {file.mimeType.split('.').pop()?.split('/').pop() || 'file'}
                          </td>
                          <td className="py-3 px-4 text-[var(--ink)]/70 text-[11px] hidden md:table-cell">
                            {file.modifiedTime ? new Date(file.modifiedTime).toLocaleDateString() : '—'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {/* Preview / Read Button */}
                              {!isFolder && (
                                <button
                                  onClick={() => handleViewContent(file)}
                                  className="p-1.5 text-[var(--ink)] hover:bg-[#ded4b9] rounded transition-colors cursor-pointer"
                                  title="View File Content"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Google Drive Link */}
                              {file.webViewLink && (
                                <a
                                  href={file.webViewLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="p-1.5 text-[var(--olive)] hover:bg-[#ded4b9] rounded transition-colors"
                                  title={t.drive_view_in_google}
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              )}

                              {/* Delete Button (Triggers Safe Confirmation Dialog) */}
                              <button
                                onClick={() => setFileToDelete(file)}
                                className="p-1.5 text-[var(--rust)] hover:bg-rose-100 rounded transition-colors cursor-pointer"
                                title="Delete File"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── MODAL 1: SAFE DELETION CONFIRMATION (MANDATORY FOR WORKSPACE OPERATIONS) ─── */}
      {fileToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border-2 border-[var(--rust)] max-w-md w-full p-6 rounded-lg shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-[var(--rust)]">
              <div className="w-10 h-10 bg-rose-100 rounded-full flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-[var(--rust)]" />
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--ink)] m-0">
                {isFa ? t.drive_confirm_delete_title : 'Confirm Permanent Deletion'}
              </h3>
            </div>

            <p className="text-xs font-mono-code text-[var(--ink)]/80 leading-relaxed">
              {isFa
                ? `آیا از حذف دائمی فایل «${fileToDelete.name}» از گوگل درایو خود اطمینان دارید؟ این عملیات غیرقابل بازگشت است.`
                : `Are you sure you want to permanently delete "${fileToDelete.name}" from your Google Drive? This action cannot be undone.`}
            </p>

            <div className="bg-[#ded4b9]/40 p-3 rounded text-[11px] font-mono-code text-[var(--ink)]/70">
              <div>File Name: <strong>{fileToDelete.name}</strong></div>
              <div>ID: <span className="opacity-75">{fileToDelete.id}</span></div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setFileToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 bg-[#ded4b9] text-[var(--ink)] hover:bg-[#ded4b9]/80 rounded font-mono-code text-xs transition-colors cursor-pointer"
              >
                {t.drive_cancel_btn}
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-[var(--rust)] text-[var(--cream)] hover:bg-rose-700 rounded font-mono-code text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer shadow"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{t.drive_delete_btn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 2: FILE CONTENT PREVIEW ─── */}
      {viewingFile && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border border-[var(--line)] max-w-3xl w-full p-6 rounded-lg shadow-2xl space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[var(--rust)]" />
                <h3 className="font-display text-lg text-[var(--ink)] m-0 truncate max-w-md font-semibold">
                  {viewingFile.file.name}
                </h3>
              </div>
              <button
                onClick={() => setViewingFile(null)}
                className="text-xs font-mono-code px-2.5 py-1 bg-[#ded4b9] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--cream)] rounded transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto bg-[var(--cream)] border border-[var(--line)] p-4 rounded font-mono-code text-xs text-[var(--ink)] whitespace-pre-wrap leading-relaxed select-text">
              {viewingFile.content}
            </div>

            <div className="flex items-center justify-between text-[11px] font-mono-code text-[var(--ink)]/70 pt-2">
              <span>MIME: {viewingFile.file.mimeType}</span>
              {viewingFile.file.webViewLink && (
                <a
                  href={viewingFile.file.webViewLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--rust)] underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>Open in Google Drive</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ─── MODAL 3: CREATE NEW CULINARY NOTE / RECIPE ─── */}
      {isNewRecipeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--paper)] border-2 border-[var(--ink)] max-w-lg w-full p-6 rounded-lg shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--line)] pb-3">
              <h3 className="font-display text-xl text-[var(--ink)] m-0 font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--gold)]" />
                <span>{isFa ? 'ثبت دستور پخت و برگه کارگاه' : 'New MILO Culinary Sheet'}</span>
              </h3>
              <button
                onClick={() => setIsNewRecipeModalOpen(false)}
                className="text-xs font-mono-code text-[var(--ink)]/60 hover:text-[var(--ink)] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRecipe} className="space-y-4 font-mono-code text-xs">
              <div>
                <label className="block text-[var(--ink)]/80 mb-1 font-semibold">Sheet / Recipe Title</label>
                <input
                  type="text"
                  required
                  value={recipeTitle}
                  onChange={(e) => setRecipeTitle(e.target.value)}
                  placeholder="e.g. Pistachio_Cream_Batch_04"
                  className="w-full p-2.5 bg-[var(--cream)] border border-[var(--line)] rounded focus:outline-none focus:border-[var(--rust)]"
                />
              </div>

              <div>
                <label className="block text-[var(--ink)]/80 mb-1 font-semibold">Prep Notes & Formula</label>
                <textarea
                  rows={8}
                  required
                  value={recipeContent}
                  onChange={(e) => setRecipeContent(e.target.value)}
                  placeholder={`MILO CULINARY LOG\nBatch: 48-Hour Fermented Schiacciata\nIngredients:\n- 100% Stoneground Iranian Flour\n- 82% Hydration Mountain Spring Water\n- 3% Roudbar EVOO\n- 2.2% Sea Salt\n- Kerman Pistachio Paste (Cold Milled)`}
                  className="w-full p-2.5 bg-[var(--cream)] border border-[var(--line)] rounded focus:outline-none focus:border-[var(--rust)]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewRecipeModalOpen(false)}
                  className="px-4 py-2 bg-[#ded4b9] text-[var(--ink)] rounded cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingRecipe || !recipeTitle.trim()}
                  className="px-4 py-2 bg-[var(--ink)] text-[var(--cream)] hover:bg-[var(--olive)] rounded font-bold flex items-center gap-1.5 cursor-pointer shadow"
                >
                  {isSavingRecipe ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>Save to Google Drive</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
