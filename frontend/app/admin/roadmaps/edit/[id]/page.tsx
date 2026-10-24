'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import RoadmapForm from '@/components/admin/RoadmapForm';
import { Loader2 } from 'lucide-react';

export default function EditRoadmapPage() {
  const params = useParams();
  const id = params?.id as string;
  const [roadmap, setRoadmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/roadmaps/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Roadmap not found');
        return res.json();
      })
      .then((data) => {
        if (data.roadmap) {
          setRoadmap(data.roadmap);
        } else {
          setError('Roadmap data missing');
        }
      })
      .catch((err) => {
        setError(err.message || 'Failed to fetch roadmap');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="p-16 text-center text-xs font-mono text-[var(--slate)] flex items-center justify-center gap-2">
        <Loader2 className="w-5 h-5 animate-spin text-[var(--evergreen)]" />
        <span>Loading roadmap details...</span>
      </div>
    );
  }

  if (error || !roadmap) {
    return (
      <div className="card-tactile p-8 text-center text-xs text-[var(--danger)] bg-rose-50 border border-rose-200">
        {error || 'Roadmap not found'}
      </div>
    );
  }

  return <RoadmapForm initialData={roadmap} isEdit={true} />;
}
