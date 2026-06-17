import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { CardSkeleton } from '../components/LoadingSkeleton';
import { 
  Plus, 
  Trash2, 
  Save, 
  Briefcase, 
  Building, 
  DollarSign, 
  Calendar, 
  Edit3, 
  X 
} from 'lucide-react';

export default function EditPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);

  // Hook Form setup
  const { 
    register, 
    handleSubmit, 
    control,
    setValue,
    formState: { errors } 
  } = useForm({
    defaultValues: {
      title: '',
      company: '',
      role: '',
      package: '',
      year: '',
      difficulty: 'medium',
      outcome: 'selected',
      rounds: [],
      questions: '',
      preparationTips: '',
      tags: ''
    }
  });

  // Rounds array manager
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'rounds'
  });

  // Fetch post details and populate form
  useEffect(() => {
    const fetchPostDetails = async () => {
      try {
        const res = await api.get(`/posts/${id}`);
        const post = res.data.data;

        // Check if user is the author or admin
        if (user && post.author._id.toString() !== user._id.toString() && user.role !== 'admin') {
          addToast('Not authorized to edit this experience log', 'error');
          navigate('/');
          return;
        }

        // Populate form fields
        setValue('title', post.title);
        setValue('company', post.company);
        setValue('role', post.role);
        setValue('package', post.package);
        setValue('year', post.year);
        setValue('difficulty', post.difficulty);
        setValue('outcome', post.outcome);
        setValue('rounds', post.rounds);
        setValue('questions', post.questions.join('\n'));
        setValue('preparationTips', post.preparationTips);
        setValue('tags', post.tags.join(', '));

        setLoading(false);
      } catch (err) {
        addToast('Failed to load post details', 'error');
        navigate('/');
      }
    };

    if (user) {
      fetchPostDetails();
    }
  }, [id, user]);

  const onSubmit = async (data) => {
    if (data.rounds.length === 0) {
      addToast('Please describe at least one interview round', 'warning');
      return;
    }

    setSaveLoading(true);

    const parsedQuestions = data.questions
      .split('\n')
      .map(q => q.trim())
      .filter(q => q.length > 0);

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
      await api.put(`/posts/${id}`, postPayload);
      addToast('Experience updated successfully', 'success');
      navigate(`/post/${id}`);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update experience', 'error');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return <CardSkeleton />;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      
      {/* Page Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '2rem' }}>
        <Edit3 size={28} style={{ color: 'var(--primary)' }} />
        <h1 style={{ fontSize: '1.75rem', margin: 0 }}>Edit Interview Experience</h1>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit(onSubmit)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '2.5rem' }}>
        
        {/* Title */}
        <div className="form-group">
          <label className="form-label" htmlFor="title">Experience Title</label>
          <input 
            id="title" 
            type="text" 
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
                className="form-control" 
                style={{ width: '100%', paddingLeft: '2.5rem' }} 
                {...register('company', { required: 'Company name is required' })} 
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

        {/* Dynamic Rounds */}
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '0.5rem' }}>
          <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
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
                <div style={{ display: 'flex', justify: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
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
                    placeholder="Round Name" 
                    className="form-control" 
                    style={{ backgroundColor: 'var(--bg-secondary)' }}
                    {...register(`rounds.${index}.name`, { required: true })} 
                  />
                  <textarea 
                    placeholder="Round Description" 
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
            className="form-control" 
            {...register('questions', { required: 'Please list some questions asked' })} 
          />
        </div>

        {/* Preparation Tips */}
        <div className="form-group">
          <label className="form-label" htmlFor="tips">Preparation Tips & Recommended Resources</label>
          <textarea 
            id="tips" 
            rows="4" 
            className="form-control" 
            {...register('preparationTips', { required: 'Preparation tips are required' })} 
          />
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label" htmlFor="tags">Tags (Comma-separated)</label>
          <input 
            id="tags" 
            type="text" 
            className="form-control" 
            {...register('tags')} 
          />
        </div>

        {/* Submit / Cancel Buttons */}
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={() => navigate(`/post/${id}`)}
            style={{ flex: 1 }}
          >
            <X size={16} /> Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={saveLoading}
            style={{ flex: 2 }}
          >
            <Save size={16} /> {saveLoading ? 'Saving changes...' : 'Save Changes'}
          </button>
        </div>

      </form>
    </div>
  );
}
