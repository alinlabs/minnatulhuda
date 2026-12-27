import { Modal } from '../../components/Modal';
import { LazyImage } from '../../components/LazyLoad';
import { Icons } from '../unit/shared';

interface ImageViewModalProps {
  imageUrl: string | null;
  onClose: () => void;
}

export function ImageViewModal({ imageUrl, onClose }: ImageViewModalProps) {
  return (
    <Modal isOpen={Boolean(imageUrl)} onClose={onClose} maxWidthClass="max-w-5xl">
      {imageUrl && (
        <div className="relative flex items-center justify-center max-h-[92dvh] sm:max-h-[90vh] overflow-y-auto rounded-t-[1.75rem] rounded-b-none sm:rounded-xl bg-slate-950">
          <LazyImage
            src={imageUrl}
            alt="Full View"
            eager
            wrapperClassName="relative flex items-center justify-center w-full min-w-[240px] min-h-[240px] rounded-t-[1.75rem] rounded-b-none sm:rounded-xl overflow-hidden bg-slate-900/60"
            className="max-w-full max-h-[88vh] object-contain"
          />
          <button
            onClick={onClose}
            aria-label="Tutup gambar"
            className="absolute top-3 right-3 z-30 p-2 flex items-center justify-center text-white/95 hover:text-white hover:scale-110 active:scale-90 transition-all duration-200 ease-out drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)] cursor-pointer focus:outline-none"
          >
            <Icons.close className="w-[22px] h-[22px]" />
          </button>
        </div>
      )}
    </Modal>
  );
}
