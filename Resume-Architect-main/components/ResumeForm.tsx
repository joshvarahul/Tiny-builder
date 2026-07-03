import React, { useState } from 'react';
import { ResumeData, Experience, Education, Skill, Project } from '../types';
import { Plus, Trash2, Wand2, ChevronDown, ChevronUp, Layout } from 'lucide-react';
import { enhanceText } from '../services/geminiService';

interface ResumeFormProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

const ResumeForm: React.FC<ResumeFormProps> = ({ data, onChange }) => {
  const [activeSection, setActiveSection] = useState<string | null>('personal');
  const [loadingEnhance, setLoadingEnhance] = useState<string | null>(null);

  const updateField = (field: keyof ResumeData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleEnhance = async (fieldId: string, text: string, type: 'summary' | 'experience' | 'project') => {
    if (!text) return;
    setLoadingEnhance(fieldId);
    const enhanced = await enhanceText(text, type);
    
    if (type === 'summary') {
      updateField('summary', enhanced);
    } else if (type === 'experience') {
      const newExp = data.experience.map(exp => 
        exp.id === fieldId ? { ...exp, description: enhanced } : exp
      );
      updateField('experience', newExp);
    } else {
      const newProj = data.projects.map(proj => 
        proj.id === fieldId ? { ...proj, description: enhanced } : proj
      );
      updateField('projects', newProj);
    }
    setLoadingEnhance(null);
  };

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  // -- Experience Handlers --
  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '', role: '', startDate: '', endDate: '', description: '', isCurrent: false
    };
    updateField('experience', [...data.experience, newExp]);
  };
  const removeExperience = (id: string) => {
    updateField('experience', data.experience.filter(e => e.id !== id));
  };
  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    updateField('experience', data.experience.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  // -- Project Handlers --
  const addProject = () => {
    const newProj: Project = {
      id: Date.now().toString(),
      title: '', link: '', description: ''
    };
    updateField('projects', [...data.projects, newProj]);
  };
  const removeProject = (id: string) => {
    updateField('projects', data.projects.filter(p => p.id !== id));
  };
  const updateProject = (id: string, field: keyof Project, value: any) => {
    updateField('projects', data.projects.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  // -- Education Handlers --
  const addEducation = () => {
    const newEdu: Education = {
      id: Date.now().toString(),
      institution: '', degree: '', startDate: '', endDate: ''
    };
    updateField('education', [...data.education, newEdu]);
  };
  const removeEducation = (id: string) => {
    updateField('education', data.education.filter(e => e.id !== id));
  };
  const updateEducation = (id: string, field: keyof Education, value: any) => {
    updateField('education', data.education.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  // -- Skill Handlers --
  const addSkill = () => {
    const newSkill: Skill = { id: Date.now().toString(), name: '', level: 'Intermediate' };
    updateField('skills', [...data.skills, newSkill]);
  };
  const removeSkill = (id: string) => {
    updateField('skills', data.skills.filter(s => s.id !== id));
  };
  const updateSkill = (id: string, name: string) => {
    updateField('skills', data.skills.map(s => s.id === id ? { ...s, name } : s));
  };

  const SectionHeader = ({ title, id }: { title: string, id: string }) => (
    <button 
      onClick={() => toggleSection(id)}
      className="w-full flex items-center justify-between p-4 bg-white border-b hover:bg-slate-50 transition-colors"
    >
      <span className="font-semibold text-slate-700">{title}</span>
      {activeSection === id ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
    </button>
  );

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-slate-100 border-r border-slate-200">
      
      {/* Template Selection */}
      <div className="bg-white mb-2 shadow-sm p-4">
        <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
          <Layout size={14} /> Select Template
        </h3>
        <div className="flex flex-wrap gap-2">
          {['modern', 'classic', 'minimal', 'sidebar', 'executive', 'creative', 'developer'].map((t) => (
            <button
              key={t}
              onClick={() => updateField('templateId', t)}
              className={`px-3 py-2 rounded border text-xs font-medium capitalize transition-all ${
                data.templateId === t 
                ? 'border-primary bg-primary/10 text-primary ring-1 ring-primary' 
                : 'border-slate-200 hover:border-slate-300 text-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Personal Info */}
      <div className="bg-white mb-2 shadow-sm">
        <SectionHeader title="Personal Information" id="personal" />
        {activeSection === 'personal' && (
          <div className="p-4 space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Full Name</label>
                <input 
                  type="text" 
                  value={data.fullName}
                  onChange={e => updateField('fullName', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Location</label>
                <input 
                  type="text" 
                  value={data.location}
                  onChange={e => updateField('location', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="New York, NY"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Email</label>
                <input 
                  type="email" 
                  value={data.email}
                  onChange={e => updateField('email', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="john@example.com"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Phone</label>
                <input 
                  type="text" 
                  value={data.phone}
                  onChange={e => updateField('phone', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="+1 (555) 000-0000"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">LinkedIn</label>
                <input 
                  type="text" 
                  value={data.linkedin}
                  onChange={e => updateField('linkedin', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="linkedin.com/in/john"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-slate-500 uppercase">Website</label>
                <input 
                  type="text" 
                  value={data.website}
                  onChange={e => updateField('website', e.target.value)}
                  className="w-full p-2 border rounded mt-1 focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="johndoe.com"
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-medium text-slate-500 uppercase">Professional Summary</label>
                <button 
                  onClick={() => handleEnhance('summary', data.summary, 'summary')}
                  disabled={loadingEnhance === 'summary'}
                  className="text-xs flex items-center gap-1 text-primary hover:text-blue-700 disabled:opacity-50"
                >
                  <Wand2 size={12} /> {loadingEnhance === 'summary' ? 'Improving...' : 'AI Enhance'}
                </button>
              </div>
              <textarea 
                value={data.summary}
                onChange={e => updateField('summary', e.target.value)}
                className="w-full p-2 border rounded h-24 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                placeholder="Briefly describe your professional background..."
              />
            </div>
          </div>
        )}
      </div>

      {/* Experience */}
      <div className="bg-white mb-2 shadow-sm">
        <SectionHeader title="Work Experience" id="experience" />
        {activeSection === 'experience' && (
          <div className="p-4 space-y-6">
            {data.experience.map((exp) => (
              <div key={exp.id} className="relative p-4 border rounded bg-slate-50">
                <button 
                  onClick={() => removeExperience(exp.id)}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
                <div className="grid grid-cols-2 gap-4 mb-2">
                  <input 
                    placeholder="Job Title"
                    value={exp.role}
                    onChange={e => updateExperience(exp.id, 'role', e.target.value)}
                    className="p-2 border rounded text-sm font-medium"
                  />
                  <input 
                    placeholder="Company"
                    value={exp.company}
                    onChange={e => updateExperience(exp.id, 'company', e.target.value)}
                    className="p-2 border rounded text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4 mb-2">
                  <input 
                    type="month"
                    value={exp.startDate}
                    onChange={e => updateExperience(exp.id, 'startDate', e.target.value)}
                    className="p-2 border rounded text-sm text-slate-500"
                  />
                  <div className="flex gap-2">
                    <input 
                      type="month"
                      value={exp.endDate}
                      disabled={exp.isCurrent}
                      onChange={e => updateExperience(exp.id, 'endDate', e.target.value)}
                      className="p-2 border rounded text-sm w-full text-slate-500 disabled:bg-slate-200"
                    />
                    <label className="flex items-center gap-1 text-xs whitespace-nowrap">
                      <input 
                        type="checkbox" 
                        checked={exp.isCurrent}
                        onChange={e => updateExperience(exp.id, 'isCurrent', e.target.checked)}
                      /> Current
                    </label>
                  </div>
                </div>
                <div className="mt-2">
                   <div className="flex justify-between items-center mb-1">
                    <label className="text-xs text-slate-500 uppercase">Key Achievements</label>
                    <button 
                       onClick={() => handleEnhance(exp.id, exp.description, 'experience')}
                       disabled={loadingEnhance === exp.id}
                       className="text-xs flex items-center gap-1 text-primary hover:text-blue-700 disabled:opacity-50"
                    >
                      <Wand2 size={12} /> {loadingEnhance === exp.id ? 'Improving...' : 'AI Enhance'}
                    </button>
                  </div>
                  <textarea 
                    value={exp.description}
                    onChange={e => updateExperience(exp.id, 'description', e.target.value)}
                    className="w-full p-2 border rounded h-24 text-sm"
                    placeholder="• Achieved X by doing Y..."
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={addExperience}
              className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-500 hover:border-primary hover:text-primary transition-colors flex justify-center items-center gap-2"
            >
              <Plus size={16} /> Add Position
            </button>
          </div>
        )}
      </div>

       {/* Projects (New Section) */}
       <div className="bg-white mb-2 shadow-sm">
        <SectionHeader title="Projects" id="projects" />
        {activeSection === 'projects' && (
          <div className="p-4 space-y-6">
            {data.projects.map((proj) => (
              <div key={proj.id} className="relative p-4 border rounded bg-slate-50">
                <button 
                  onClick={() => removeProject(proj.id)}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
                <div className="grid grid-cols-2 gap-4 mb-2">
                  <input 
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={e => updateProject(proj.id, 'title', e.target.value)}
                    className="p-2 border rounded text-sm font-medium"
                  />
                  <input 
                    placeholder="Link (e.g. GitHub)"
                    value={proj.link}
                    onChange={e => updateProject(proj.id, 'link', e.target.value)}
                    className="p-2 border rounded text-sm"
                  />
                </div>
                <div className="mt-2">
                   <div className="flex justify-between items-center mb-1">
                    <label className="text-xs text-slate-500 uppercase">Description</label>
                    <button 
                       onClick={() => handleEnhance(proj.id, proj.description, 'project')}
                       disabled={loadingEnhance === proj.id}
                       className="text-xs flex items-center gap-1 text-primary hover:text-blue-700 disabled:opacity-50"
                    >
                      <Wand2 size={12} /> {loadingEnhance === proj.id ? 'Improving...' : 'AI Enhance'}
                    </button>
                  </div>
                  <textarea 
                    value={proj.description}
                    onChange={e => updateProject(proj.id, 'description', e.target.value)}
                    className="w-full p-2 border rounded h-24 text-sm"
                    placeholder="Briefly describe what you built and the tech stack used..."
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={addProject}
              className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-500 hover:border-primary hover:text-primary transition-colors flex justify-center items-center gap-2"
            >
              <Plus size={16} /> Add Project
            </button>
          </div>
        )}
      </div>

      {/* Education */}
      <div className="bg-white mb-2 shadow-sm">
        <SectionHeader title="Education" id="education" />
        {activeSection === 'education' && (
          <div className="p-4 space-y-4">
             {data.education.map((edu) => (
              <div key={edu.id} className="relative p-4 border rounded bg-slate-50">
                <button 
                  onClick={() => removeEducation(edu.id)}
                  className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                >
                  <Trash2 size={16} />
                </button>
                <div className="grid grid-cols-1 gap-2 mb-2">
                  <input 
                    placeholder="School / University"
                    value={edu.institution}
                    onChange={e => updateEducation(edu.id, 'institution', e.target.value)}
                    className="p-2 border rounded text-sm font-medium"
                  />
                  <input 
                    placeholder="Degree / Certificate"
                    value={edu.degree}
                    onChange={e => updateEducation(edu.id, 'degree', e.target.value)}
                    className="p-2 border rounded text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input 
                    type="month"
                    value={edu.startDate}
                    onChange={e => updateEducation(edu.id, 'startDate', e.target.value)}
                    className="p-2 border rounded text-sm text-slate-500"
                  />
                   <input 
                    type="month"
                    value={edu.endDate}
                    onChange={e => updateEducation(edu.id, 'endDate', e.target.value)}
                    className="p-2 border rounded text-sm text-slate-500"
                  />
                </div>
              </div>
            ))}
            <button 
              onClick={addEducation}
              className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-500 hover:border-primary hover:text-primary transition-colors flex justify-center items-center gap-2"
            >
              <Plus size={16} /> Add Education
            </button>
          </div>
        )}
      </div>

       {/* Skills */}
      <div className="bg-white mb-2 shadow-sm">
        <SectionHeader title="Skills" id="skills" />
        {activeSection === 'skills' && (
          <div className="p-4">
            <div className="flex flex-wrap gap-2 mb-4">
              {data.skills.map((skill) => (
                <div key={skill.id} className="group flex items-center bg-slate-100 border rounded-full pl-3 pr-1 py-1 text-sm">
                  <input 
                    value={skill.name}
                    onChange={e => updateSkill(skill.id, e.target.value)}
                    className="bg-transparent border-none focus:outline-none w-24 text-slate-700"
                    placeholder="Skill"
                  />
                   <button 
                    onClick={() => removeSkill(skill.id)}
                    className="p-1 rounded-full text-slate-400 hover:text-red-500"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
             <button 
              onClick={addSkill}
              className="w-full py-2 border-2 border-dashed border-slate-300 rounded text-slate-500 hover:border-primary hover:text-primary transition-colors flex justify-center items-center gap-2"
            >
              <Plus size={16} /> Add Skill
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default ResumeForm;