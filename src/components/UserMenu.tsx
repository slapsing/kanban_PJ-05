import React from 'react';

type UserMenuProps = {
    isOpen: boolean;
    onToggle: () => void;
};

const UserMenu: React.FC<UserMenuProps> = ({isOpen, onToggle}) => {
    return (
        <div
            className="user-wrap"
            onClick={e => e.stopPropagation()}
        >
            <button
                className="user"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={e => {
                    e.stopPropagation();
                    onToggle();
                }}
                onKeyDown={e => {
                    if (e.key === 'Escape') {
                        e.stopPropagation();
                        if (isOpen) onToggle();
                    }
                }}
            >
                <div className="user__avatar"/>
                <span className="user__arrow">{isOpen ? '▴' : '▾'}</span>
            </button>

            {isOpen && (
                <div className="user-menu" role="menu">
                    <ul className="user-menu__list">
                        <li className="user-menu__item" role="menuitem" tabIndex={0}>
                            Profile
                        </li>
                        <li className="user-menu__item" role="menuitem" tabIndex={0}>
                            Log Out
                        </li>
                    </ul>
                </div>
            )}
        </div>
    );
};

export default UserMenu;
