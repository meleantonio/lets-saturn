'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { MessageSquarePlus, X } from 'lucide-react';

interface ReviewCommentPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (comment: string) => void;
  sentenceText: string;
  existingComment?: string;
}

export function ReviewCommentPopover({
  isOpen,
  onClose,
  onSubmit,
  sentenceText,
  existingComment,
}: ReviewCommentPopoverProps) {
  const [comment, setComment] = useState(existingComment || '');

  const handleSubmit = () => {
    if (comment.trim()) {
      onSubmit(comment.trim());
      setComment('');
      onClose();
    }
  };

  const handleClose = () => {
    setComment('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquarePlus className="h-5 w-5 text-blue-500" />
            Add Review Comment
          </DialogTitle>
          <DialogDescription>
            Add a comment for this sentence. Your comments will be used to improve the report.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Selected sentence */}
          <div className="bg-muted/50 rounded-lg p-3 border">
            <p className="text-xs font-medium text-muted-foreground mb-1">Selected Sentence</p>
            <p className="text-sm italic">&ldquo;{sentenceText}&rdquo;</p>
          </div>
          
          {/* Comment input */}
          <div>
            <Textarea
              placeholder="Add your feedback, suggestions, or corrections..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              className="resize-none"
              autoFocus
            />
            <p className="text-xs text-muted-foreground mt-2">
              Tip: Be specific about what should be changed or why this sentence needs attention.
            </p>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!comment.trim()}>
            <MessageSquarePlus className="h-4 w-4 mr-2" />
            Add Comment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
