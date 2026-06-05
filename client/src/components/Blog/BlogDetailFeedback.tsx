import { ContactForm } from "@/components/Contact/ContactForm";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface BlogDetailFeedbackProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BlogDetailFeedback({ open, onOpenChange }: BlogDetailFeedbackProps) {
  const handleSuccess = () => {
    // Dialog will be closed by parent component
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white p-0 border-0">
        <ContactForm onSuccess={() => onOpenChange(false)} source="blog" />
      </DialogContent>
    </Dialog>
  );
}
