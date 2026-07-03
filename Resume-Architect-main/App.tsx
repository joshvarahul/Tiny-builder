import React, { useState } from 'react';
import { ResumeData } from './types';
import ResumeForm from './components/ResumeForm';
import ResumePreview from './components/ResumePreview';
import CVChecker from './components/CVChecker';
import { FileText, CheckSquare, Download, Printer } from 'lucide-react';

const initialData: ResumeData = {
  fullName: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  website: '',
  summary: '',
  experience: [],
  projects: [],
  education: [],
  skills: [],
  templateId: 'modern'
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'builder' | 'checker'>('builder');
  const [resumeData, setResumeData] = useState<ResumeData>(initialData);

  const handlePrint = () => {
    window.print();
  };

  const downloadPDF = () => {
    const element = document.getElementById('resume-preview');
    if (!element) return;

    // Clone element to prevent UI preview scale transform from distorting PDF rendering
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'none';
    clone.style.boxShadow = 'none';
    clone.style.margin = '0';
    clone.style.padding = '0';
    clone.style.width = '210mm';
    clone.style.minHeight = '297mm';
    
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '-9999px';
    container.appendChild(clone);
    document.body.appendChild(container);

    const filename = `${resumeData.fullName.trim().replace(/\s+/g, '_') || 'resume'}_resume.pdf`;
    const opt = {
      margin:       0,
      filename:     filename,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true,
        letterRendering: true
      },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Call window.html2pdf loaded from index.html
    // @ts-ignore
    window.html2pdf().from(clone).set(opt).save().then(() => {
      document.body.removeChild(container);
    }).catch((err: any) => {
      console.error('Direct PDF export error:', err);
      document.body.removeChild(container);
    });
  };

  const downloadWord = () => {
    // Extract JIT Tailwind CSS dynamically compiled in <style> tags to render layout in Word
    const styles = Array.from(document.querySelectorAll('style'))
      .map(style => style.innerHTML)
      .join('\n');

    const header = "<html xmlns:o='urn:schemas-microsoft-com:office:office' "+
      "xmlns:w='urn:schemas-microsoft-com:office:word' "+
      "xmlns='http://www.w3.org/TR/REC-html40'>"+
      "<head>" +
      "<meta charset='utf-8'>" +
      "<title>Resume</title>" +
      "<style>" +
      styles + 
      "\nbody { font-family: 'Inter', Arial, sans-serif; }\n" +
      "@page { size: A4; margin: 1.5cm 1.5cm 1.5cm 1.5cm; }\n" +
      "</style>" +
      "</head><body>";
    const footer = "</body></html>";
    const previewEl = document.getElementById('resume-preview');
    const sourceHTML = header + (previewEl ? previewEl.innerHTML : '') + footer;
    
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const fileDownload = document.createElement("a");
    document.body.appendChild(fileDownload);
    fileDownload.href = source;
    fileDownload.download = `${resumeData.fullName.trim().replace(/\s+/g, '_') || 'resume'}_resume.doc`;
    fileDownload.click();
    document.body.removeChild(fileDownload);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Navbar */}
      <nav className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 relative shadow-sm no-print">
        <div className="flex items-center gap-2">
          <div className="bg-primary text-white p-1.5 rounded-lg">
            <FileText size={20} />
          </div>
          <span className="font-bold text-lg text-slate-800">Resume<span className="text-primary">Architect</span></span>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('builder')}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'builder' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Builder
          </button>
          <button
             onClick={() => setActiveTab('checker')}
             className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
              activeTab === 'checker' ? 'bg-white text-primary shadow-sm' : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            CV Checker
          </button>
        </div>

        <div className="flex items-center gap-3">
          {activeTab === 'builder' && (
            <>
               <button 
                onClick={downloadWord}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                title="Download Word (.doc)"
              >
                <Download size={16} /> Word
              </button>
              <button 
                onClick={downloadPDF}
                className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
                title="Download Direct PDF"
              >
                <FileText size={16} /> PDF
              </button>
              <button 
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg text-sm font-medium hover:bg-slate-700 transition-colors"
                title="Print or Save vector PDF"
              >
                <Printer size={16} /> Print / Vector PDF
              </button>
            </>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative">
        {activeTab === 'builder' ? (
          <div className="flex h-full">
            {/* Left: Form Input */}
            <div className="w-full md:w-1/2 lg:w-5/12 h-full z-10 no-print">
              <ResumeForm data={resumeData} onChange={setResumeData} />
            </div>
            
            {/* Right: Preview */}
            <div className="hidden md:block w-1/2 lg:w-7/12 h-full bg-slate-200 relative">
               <div className="absolute inset-0">
                  <ResumePreview data={resumeData} />
               </div>
            </div>
            
            {/* Print-only View (Hidden on screen) */}
            <div className="hidden print-area">
                <ResumePreview data={resumeData} />
            </div>
          </div>
        ) : (
          <CVChecker />
        )}
      </main>
    </div>
  );
};

export default App;