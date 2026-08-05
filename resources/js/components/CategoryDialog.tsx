import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useModals } from '@/contexts/ModalContext';
import { CategoryForm } from '@/components/CategoryForm';

export function CategoryDialog() {
    const { categoryOpen, editingCategory, closeCategory } = useModals();

    return (
        <Dialog open={categoryOpen} onOpenChange={(open) => !open && closeCategory()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingCategory ? 'Edit Category' : 'New Category'}</DialogTitle>
                </DialogHeader>
                <CategoryForm
                    key={editingCategory?.id ?? 'new'}
                    category={editingCategory}
                    onSuccess={closeCategory}
                />
            </DialogContent>
        </Dialog>
    );
}
