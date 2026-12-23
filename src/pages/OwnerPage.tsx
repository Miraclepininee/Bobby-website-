import { useNavigate } from 'react-router-dom';
import { OwnerPortalModal } from '../components/OwnerPortalModal';

export function OwnerPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] bg-canvas">
      <OwnerPortalModal open={true} onClose={() => navigate('/')} />
    </div>
  );
}
