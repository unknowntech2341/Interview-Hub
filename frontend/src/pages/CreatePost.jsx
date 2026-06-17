import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { 
  Plus, 
  Trash2, 
  Save, 
  Briefcase, 
  Building, 
  DollarSign, 
  Calendar, 
  PlusCircle, 
  FileText 
} from 'lucide-react';

export default function CreatePost() {
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // Hook Form setup
  const { 
    register, 
    handleSubmit, 
    control,
    formState: { errors } 
  } = useForm({
    defaultValues: {
      title: '',
      company: '',
      role: '',
      package: '',
      year: new Date().getFullYear(),
      difficulty: 'medium',
      outcome: 'selected',
      rounds: [{ name: 'Round 1: Online Assessment', description: '' }],
      questions: '',
      preparationTips: '',
      tags: ''
    }
  });

  // Dynamic fields array helper for Rounds
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'rounds'
  });

  const onSubmit = async (data) => {
    // Basic validation
    if (data.rounds.length === 0) {
      addToast('Please describe at least one interview round', 'warning');
      return;
    }
    
    // Check if any round has empty name or description
    const hasInvalidRound = data.rounds.some(r => !r.name.trim() || !r.description.trim());
    if (hasInvalidRound) {
      addToast('Please fill all round names and descriptions', 'warning');
      return;
    }

    setLoading(true);

    // Parse questions: split by newline, filter empty
    const parsedQuestions = data.questions
      .split('\n')
      .map(q => q.trim())
      .filter(q => q.length > 0);

    if (parsedQuestions.length === 0) {
      addToast('Please list at least one question asked', 'warning');
      setLoading(false);
      return;
    }

    // Parse tags: split by comma, trim
    const parsedTags = data.tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const postPayload = {
      title: data.title,
      company: data.company,
      role: data.role,
      package: parseFloat(data.package),
      year: parseInt(data.year),
      difficulty: data.difficulty,
      outcome: data.outcome,
      rounds: data.rounds,
      questions: parsedQuestions,
      preparationTips: data.preparationTips,
      tags: parsedTags
    };

    try {
      await api.post('/posts', postPayload);
      addToast('Interview experience shared successfully! Points added.', 'success');
      navigate('/');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to share experience', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Page Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
        <PlusCircle size={28} style={{ color: 'var(--primary)' }} />
        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Share Your Interview Experience</h1>
      </div>

      {/* Form Wrapper */}
      <form onSubmit={handleSubmit(onSubmit)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '2.5rem' }}>
        
        {/* Title */}
        <div className="form-group">
          <label className="form-label" htmlFor="title">Experience Title</label>
          <input 
            id="title" 
            type="text" 
            placeholder="e.g. Google SDE-1 Recruitment Experience (On-Campus)" 
            className="form-control" 
            {...register('title', { required: 'Title is required', maxLength: 100 })} 
          />
          {errors.title && <span className="form-error">{errors.title.message}</span>}
        </div>

        {/* Company & Role */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="company">Company Name</label>
            <div style={{ position: 'relative' }}>
              <Building size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="company" 
                type="text" 
                placeholder="e.g. Google" 
                className="form-control" 
                style={{ width: '100%', paddingLeft: '2.5rem' }} 
                {...register('company', { required: 'Company is required' })} 
              />
            </div>
            {errors.company && <span className="form-error">{errors.company.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="role">Job Role / Designation</label>
            <div style={{ position: 'relative' }}>
              <Briefcase size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="role" 
                type="text" 
                placeholder="e.g. Software Engineer (L3)" 
                className="form-control" 
                style={{ width: '100%', paddingLeft: '2.5rem' }} 
                {...register('role', { required: 'Role is required' })} 
              />
            </div>
            {errors.role && <span className="form-error">{errors.role.message}</span>}
          </div>
        </div>

        {/* CTC Package & Recruitment Year */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="package">Compensation Package (LPA)</label>
            <div style={{ position: 'relative' }}>
              <DollarSign size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="package" 
                type="number" 
                step="0.1" 
                placeholder="e.g. 18.5" 
                className="form-control" 
                style={{ width: '100%', paddingLeft: '2.5rem' }} 
                {...register('package', { required: 'Compensation is required', min: 0 })} 
              />
            </div>
            {errors.package && <span className="form-error">{errors.package.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="year">Recruitment Year</label>
            <div style={{ position: 'relative' }}>
              <Calendar size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                id="year" 
                type="number" 
                className="form-control" 
                style={{ width: '100%', paddingLeft: '2.5rem' }} 
                {...register('year', { 
                  required: 'Year is required',
                  min: { value: 2000, message: 'Year must be after 2000' },
                  max: { value: new Date().getFullYear(), message: 'Year cannot be in the future' }
                })} 
              />
            </div>
            {errors.year && <span className="form-error">{errors.year.message}</span>}
          </div>
        </div>

        {/* Difficulty & Outcome */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label" htmlFor="difficulty">Interview Difficulty</label>
            <select id="difficulty" className="form-control" {...register('difficulty')}>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="outcome">Final Outcome</label>
            <select id="outcome" className="form-control" {...register('outcome')}>
              <option value="selected">Selected / Offered</option>
              <option value="not-selected">Not Selected</option>
            </select>
          </div>
        </div>

        {/* Dynamic Interview Rounds */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Interview Rounds Description</h3>
            <button 
              type="button" 
              onClick={() => append({ name: `Round ${fields.length + 1}`, description: '' })}
              className="btn btn-secondary" 
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', display: 'flex', gap: '4px' }}
            >
              <Plus size={14} /> Add Round
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {fields.map((field, index) => (
              <div key={field.id} className="card" style={{ padding: '1.25rem', backgroundColor: 'var(--bg-primary)', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <h4 style={{ margin: 0 }}>Round #{index + 1}</h4>
                  {fields.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => remove(index)} 
                      style={{ color: 'var(--danger)', cursor: 'pointer' }}
                      title="Remove Round"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. Round 2: Technical Interview" 
                    className="form-control" 
                    style={{ backgroundColor: 'var(--bg-secondary)' }}
                    {...register(`rounds.${index}.name`, { required: true })} 
                  />
                  <textarea 
                    placeholder="Describe details of the round (e.g., Duration, topics discussed, interview panel structure)" 
                    rows="3" 
                    className="form-control" 
                    style={{ backgroundColor: 'var(--bg-secondary)' }}
                    {...register(`rounds.${index}.description`, { required: true })} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Questions Asked */}
        <div className="form-group" style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
          <label className="form-label" htmlFor="questions">Questions Asked (One question per line)</label>
          <textarea 
            id="questions" 
            rows="5" 
            placeholder="e.g.&#10;Write a function to check if a binary tree is BST&#10;Explain MVC architecture&#10;Describe a challenging project you did" 
            className="form-control" 
            {...register('questions', { required: 'Please list some questions asked' })} 
          />
          {errors.questions && <span className="form-error">{errors.questions.message}</span>}
        </div>

        {/* Preparation Tips */}
        <div className="form-group">
          <label className="form-label" htmlFor="tips">Preparation Tips & Recommended Resources</label>
          <textarea 
            id="tips" 
            rows="4" 
            placeholder="Describe what helped you prepare (e.g. Leetcode, GeeksforGeeks, System Design primer, behavioral questions strategies)..." 
            className="form-control" 
            {...register('preparationTips', { required: 'Preparation tips are required' })} 
          />
          {errors.preparationTips && <span className="form-error">{errors.preparationTips.message}</span>}
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label" htmlFor="tags">Tags (Comma-separated)</label>
          <input 
            id="tags" 
            type="text" 
            placeholder="e.g. dsa, system-design, dbms, behavioral, google" 
            className="form-control" 
            {...register('tags')} 
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Help other students find your experience by categorizing it.</span>
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={loading}
          style={{ width: '100%', padding: '0.9rem', fontSize: '1rem', marginTop: '1rem' }}
        >
          <Save size={18} /> {loading ? 'Sharing experience...' : 'Publish Experience'}
        </button>

      </form>
    </div>
  );
}
