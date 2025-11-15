import React, {useState} from 'react';
import styles from '../pages/TaskPage.module.css';

type Props = {
    description?: string;
    onSave: (next: string) => void;
};

const TaskDescription: React.FC<Props> = ({description, onSave}) => {
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState(description ?? '');

    const handleSave = () => {
        onSave(draft);
        setIsEditing(false);
    };

    const handleCancel = () => {
        setDraft(description ?? '');
        setIsEditing(false);
    };

    if (!isEditing) {
        return (
            <>
                <p className={styles.desc}>
                    {description && description.trim()
                        ? description
                        : 'This task has no description'}
                </p>
                <div className={styles.actions}>
                    <button
                        className="add-btn add-btn--link"
                        onClick={() => setIsEditing(true)}
                    >
                        Edit
                    </button>
                </div>
            </>
        );
    }

    return (
        <>
      <textarea
          className={styles.textarea}
          placeholder="Type description"
          value={draft}
          onChange={e => setDraft(e.target.value)}
          rows={6}
      />
            <div className={styles.actions}>
                <button
                    className="add-btn add-btn--primary"
                    onClick={handleSave}
                >
                    Save
                </button>
                <button
                    className="add-btn add-btn--link"
                    type="button"
                    onClick={handleCancel}
                >
                    Cancel
                </button>
            </div>
        </>
    );
};

export default TaskDescription;
