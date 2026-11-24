// src/pages/Settings/Settings.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AvatarModal from './Avatar/AvatarModal';
import Education from './Education/Education';
import Experience from './Experience/Experience';
import Skills from './Skills/Skills';
import Technology from './Technology/Technology';
import Soft from './Soft/Soft';
import { getSkills, fetchCsrfToken, updateSkill } from '../../api/skills';
import { getTechnologies, updateTechnology } from '../../api/technology';
import { getEducations, updateEducation } from '../../api/education';
import { getExperiences, updateExperience } from '../../api/experience';
import {
    getBaseTechnologies,
    getBaseInstitutions,
    getBasePositions,
    getBaseCompanies,
    getBaseSpecialties,
} from '../../api/basic-settings';
import { getCurrentUser } from '../../api/auth';
import { getAvatars, uploadAvatar, deleteAvatar, setPrimaryAvatar } from '../../api/avatar';
import './Settings.css';

import cartIcon from '../Homepage/icons/basket.png';
import favoriteIcon from '../Homepage/icons/favorite.png';
import ordersIcon from '../Homepage/icons/orders.png';
import chatIcon from '../Homepage/icons/chat.png';
import searchIcon from '../Homepage/icons/search.png';

const Settings = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('account');
    const [userData, setUserData] = useState(null);
    const [profileData, setProfileData] = useState({
        about: '',
        technologies: '',
        avatar: null,
    });
    const [skillsList, setSkillsList] = useState([]);
    const [experienceList, setExperienceList] = useState([]);
    const [educationList, setEducationList] = useState([]);
    const [technologyList, setTechnologyList] = useState([]);

    // Р‘Р°Р·РѕРІС‹Рµ СЃРїСЂР°РІРѕС‡РЅРёРєРё
    const [baseTechnologies, setBaseTechnologies] = useState([]);
    const [baseInstitutions, setBaseInstitutions] = useState([]);
    const [basePositions, setBasePositions] = useState([]);
    const [baseCompanies, setBaseCompanies] = useState([]);
    const [baseSpecialties, setBaseSpecialties] = useState([]);

    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [category, setCategory] = useState(null);

    const [showGalleryModal, setShowGalleryModal] = useState(false);
    const [avatarGallery, setAvatarGallery] = useState([]);
    const [selectedAvatarId, setSelectedAvatarId] = useState(null);

    const [profileTab, setProfileTab] = useState('skills');
    const [saving, setSaving] = useState(false);

    // ------------------------------------------------------------------------
    // Р—РђР“Р РЈР—РљРђ Р”РђРќРќР«РҐ
    // ------------------------------------------------------------------------
    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (!stored) {
            navigate('/');
            return;
        }

        const loadAllData = async () => {
            try {
                const user = JSON.parse(stored);
                setUserData({
                    id: user.id,
                    email: user.email,
                    display_name: user.displayName || 'РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ',
                    company: user.company || '',
                });

                await fetchCsrfToken();

                // РўРµРєСѓС‰РёР№ РїРѕР»СЊР·РѕРІР°С‚РµР»СЊ
                const currentUser = await getCurrentUser();
                setProfileData(prev => ({
                    ...prev,
                    about: currentUser.display_name || '',
                    technologies: '',
                    avatar: currentUser.avatar || null,
                }));

                // РђРІР°С‚Р°СЂС‹
                try {
                    const avatars = await getAvatars();
                    setAvatarGallery(avatars);
                    const primary = avatars.find(a => a.is_primary) || avatars[0] || null;
                    setSelectedAvatarId(primary ? primary.id : null);
                } catch (err) {
                    console.warn('РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ Р°РІР°С‚Р°СЂС‹:', err);
                    setAvatarGallery([]);
                    setSelectedAvatarId(null);
                }

                // Р‘Р°Р·РѕРІС‹Рµ СЃРїСЂР°РІРѕС‡РЅРёРєРё
                try {
                    const [baseTechs, baseInsts, basePos, baseComps, baseSpecs] = await Promise.all([
                        getBaseTechnologies().catch(() => []),
                        getBaseInstitutions().catch(() => []),
                        getBasePositions().catch(() => []),
                        getBaseCompanies().catch(() => []),
                        getBaseSpecialties().catch(() => []),
                    ]);
                    setBaseTechnologies(baseTechs);
                    setBaseInstitutions(baseInsts);
                    setBasePositions(basePos);
                    setBaseCompanies(baseComps);
                    setBaseSpecialties(baseSpecs);
                } catch (err) {
                    console.warn('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё Р±Р°Р·РѕРІС‹С… СЃРїСЂР°РІРѕС‡РЅРёРєРѕРІ:', err);
                }

                // РќР°РІС‹РєРё
                try {
                    const skills = await getSkills();
                    const transformed = skills.map(skill => ({
                        ...skill,
                        images: (skill.images || []).map((src, index) => ({
                            id: `${skill.id}-img-${index}`,
                            src: src,
                        })),
                    }));
                    setSkillsList(transformed);
                } catch (err) {
                    console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РЅР°РІС‹РєРѕРІ:', err);
                    setSkillsList([]);
                }

                // РўРµС…РЅРѕР»РѕРіРёРё
                try {
                    const techs = await getTechnologies();
                    const transformedTechs = techs.map(tech => ({
                        ...tech,
                        images: (tech.images || []).map((src, index) => ({
                            id: `${tech.id}-img-${index}`,
                            src: src,
                        })),
                    }));
                    setTechnologyList(transformedTechs);
                } catch (err) {
                    console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё С‚РµС…РЅРѕР»РѕРіРёР№:', err);
                    setTechnologyList([]);
                }

                // РћР±СЂР°Р·РѕРІР°РЅРёРµ
                try {
                    const edus = await getEducations();
                    const transformedEdus = edus.map(edu => ({
                        ...edu,
                        images: (edu.images || []).map((src, index) => ({
                            id: `${edu.id}-img-${index}`,
                            src: src,
                        })),
                    }));
                    setEducationList(transformedEdus);
                } catch (err) {
                    console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РѕР±СЂР°Р·РѕРІР°РЅРёСЏ:', err);
                    setEducationList([]);
                }

                // РћРїС‹С‚ СЂР°Р±РѕС‚С‹
                try {
                    const exps = await getExperiences();
                    const transformedExps = exps.map(exp => ({
                        ...exp,
                        images: (exp.images || []).map((src, index) => ({
                            id: `${exp.id}-img-${index}`,
                            src: src,
                        })),
                    }));
                    setExperienceList(transformedExps);
                } catch (err) {
                    console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РѕРїС‹С‚Р° СЂР°Р±РѕС‚С‹:', err);
                    setExperienceList([]);
                }

                // РџРѕРґРїРёСЃРєРё
                const storedSubs = localStorage.getItem('subscriptions');
                if (storedSubs) {
                    setSubscriptions(JSON.parse(storedSubs));
                } else {
                    setSubscriptions([
                        { id: 1, name: 'РќРѕРІРѕСЃС‚Рё', active: true },
                        { id: 2, name: 'РћР±РЅРѕРІР»РµРЅРёСЏ', active: false },
                    ]);
                }

                setLoading(false);
            } catch (e) {
                console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РґР°РЅРЅС‹С…', e);
                setError('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё РґР°РЅРЅС‹С…');
                setLoading(false);
            }
        };

        loadAllData();
    }, [navigate]);

    // ------------------------------------------------------------------------
    // РђРљРљРђРЈРќРў
    // ------------------------------------------------------------------------
    const handleUserChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));
    };

    const handleSaveAccount = () => {
        try {
            const stored = JSON.parse(localStorage.getItem('user'));
            const updatedUser = {
                ...stored,
                displayName: userData.display_name,
                company: userData.company,
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setSuccess('РР·РјРµРЅРµРЅРёСЏ Р°РєРєР°СѓРЅС‚Р° СЃРѕС…СЂР°РЅРµРЅС‹!');
            setError('');
            setTimeout(() => setSuccess(''), 4000);
        } catch (e) {
            console.error('РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ', e);
            setError('РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РёР·РјРµРЅРµРЅРёСЏ');
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    // ------------------------------------------------------------------------
    // РђР’РђРўРђР Р«
    // ------------------------------------------------------------------------
    const addAvatarToGallery = async (file) => {
        try {
            const newAvatar = await uploadAvatar(file);
            setAvatarGallery(prev => [...prev, newAvatar]);
            if (newAvatar.is_primary || avatarGallery.length === 0) {
                setSelectedAvatarId(newAvatar.id);
                setProfileData(prev => ({ ...prev, avatar: newAvatar.image }));
            }
            setSuccess('РђРІР°С‚Р°СЂ Р·Р°РіСЂСѓР¶РµРЅ');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('РћС€РёР±РєР° Р·Р°РіСЂСѓР·РєРё Р°РІР°С‚Р°СЂР°:', err);
            setError('РќРµ СѓРґР°Р»РѕСЃСЊ Р·Р°РіСЂСѓР·РёС‚СЊ Р°РІР°С‚Р°СЂ');
        }
    };

    const handleSelectAvatar = async (index) => {
        const avatar = avatarGallery[index];
        if (!avatar) return;
        try {
            await setPrimaryAvatar(avatar.id);
            setAvatarGallery(prev =>
                prev.map(a => ({
                    ...a,
                    is_primary: a.id === avatar.id,
                }))
            );
            setSelectedAvatarId(avatar.id);
            setProfileData(prev => ({ ...prev, avatar: avatar.image }));
            setSuccess('РћСЃРЅРѕРІРЅРѕР№ Р°РІР°С‚Р°СЂ РѕР±РЅРѕРІР»С‘РЅ');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('РћС€РёР±РєР° СѓСЃС‚Р°РЅРѕРІРєРё РѕСЃРЅРѕРІРЅРѕРіРѕ Р°РІР°С‚Р°СЂР°:', err);
            setError('РќРµ СѓРґР°Р»РѕСЃСЊ РёР·РјРµРЅРёС‚СЊ РѕСЃРЅРѕРІРЅРѕР№ Р°РІР°С‚Р°СЂ');
        }
    };

    const handleRemoveAvatar = async (index) => {
        const avatar = avatarGallery[index];
        if (!avatar) return;
        try {
            await deleteAvatar(avatar.id);
            const newGallery = avatarGallery.filter(a => a.id !== avatar.id);
            setAvatarGallery(newGallery);
            if (selectedAvatarId === avatar.id) {
                const primary = newGallery.find(a => a.is_primary) || newGallery[0] || null;
                setSelectedAvatarId(primary ? primary.id : null);
                setProfileData(prev => ({
                    ...prev,
                    avatar: primary ? primary.image : null,
                }));
            }
            setSuccess('РђРІР°С‚Р°СЂ СѓРґР°Р»С‘РЅ');
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            console.error('РћС€РёР±РєР° СѓРґР°Р»РµРЅРёСЏ Р°РІР°С‚Р°СЂР°:', err);
            setError('РќРµ СѓРґР°Р»РѕСЃСЊ СѓРґР°Р»РёС‚СЊ Р°РІР°С‚Р°СЂ');
        }
    };

    // ------------------------------------------------------------------------
    // РЎРћРҐР РђРќР•РќРР• РџР РћР¤РР›РЇ
    // ------------------------------------------------------------------------
    const handleSaveProfile = async () => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            localStorage.setItem('profileData', JSON.stringify({
                about: profileData.about,
                technologies: profileData.technologies,
            }));

            const errors = [];

            // РќР°РІС‹РєРё
            for (const skill of skillsList) {
                const nameToSave = skill.name.trim() || 'Р‘РµР· РЅР°Р·РІР°РЅРёСЏ';
                const payload = {
                    name: nameToSave,
                    level: skill.level,
                    description: skill.description || '',
                    images: skill.images.map(img => img.src),
                };
                try {
                    await updateSkill(skill.id, payload);
                } catch (err) {
                    console.error(`РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ РЅР°РІС‹РєР° ${skill.id}:`, err);
                    errors.push(`РќР°РІС‹Рє "${nameToSave}" РЅРµ СЃРѕС…СЂР°РЅС‘РЅ: ${err.response?.data?.detail || err.message}`);
                }
            }

            // РўРµС…РЅРѕР»РѕРіРёРё
            for (const tech of technologyList) {
                const nameToSave = tech.name.trim() || 'Р‘РµР· РЅР°Р·РІР°РЅРёСЏ';
                const payload = {
                    name: nameToSave,
                    level: tech.level,
                    description: tech.description || '',
                    implementations: tech.implementations || [],
                    images: tech.images.map(img => img.src),
                    base_technology: tech.base_technology || null,
                };
                try {
                    await updateTechnology(tech.id, payload);
                } catch (err) {
                    console.error(`РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ С‚РµС…РЅРѕР»РѕРіРёРё ${tech.id}:`, err);
                    errors.push(`РўРµС…РЅРѕР»РѕРіРёСЏ "${nameToSave}" РЅРµ СЃРѕС…СЂР°РЅРµРЅР°: ${err.response?.data?.detail || err.message}`);
                }
            }

            // РћР±СЂР°Р·РѕРІР°РЅРёРµ
            for (const edu of educationList) {
                const payload = {
                    specialty: (edu.specialty || '').trim() || 'Р‘РµР· РЅР°Р·РІР°РЅРёСЏ',
                    start_date: edu.start_date || null,
                    end_date: edu.end_date || null,
                    institution: (edu.institution || '').trim() || 'РќРµ СѓРєР°Р·Р°РЅРѕ',
                    description: edu.description || '',
                    images: edu.images.map(img => img.src),
                    base_institution: edu.base_institution || null,
                    base_specialty: edu.base_specialty || null,
                };
                try {
                    await updateEducation(edu.id, payload);
                } catch (err) {
                    console.error(`РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ РѕР±СЂР°Р·РѕРІР°РЅРёСЏ ${edu.id}:`, err);
                    errors.push(`РћР±СЂР°Р·РѕРІР°РЅРёРµ "${payload.specialty}" РЅРµ СЃРѕС…СЂР°РЅРµРЅРѕ: ${err.response?.data?.detail || err.message}`);
                }
            }

            // РћРїС‹С‚ СЂР°Р±РѕС‚С‹
            for (const exp of experienceList) {
                const payload = {
                    company: (exp.company || '').trim() || 'РќРµ СѓРєР°Р·Р°РЅРѕ',
                    position: (exp.position || '').trim() || 'РќРµ СѓРєР°Р·Р°РЅРѕ',
                    start_date: exp.start_date || null,
                    end_date: exp.is_current ? null : (exp.end_date || null),
                    is_current: !!exp.is_current,
                    description: exp.description || '',
                    images: exp.images.map(img => img.src),
                    base_position: exp.base_position || null,
                    base_company: exp.base_company || null,
                };
                try {
                    await updateExperience(exp.id, payload);
                } catch (err) {
                    console.error(`РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ РѕРїС‹С‚Р° ${exp.id}:`, err);
                    errors.push(`РћРїС‹С‚ "${payload.position}" РЅРµ СЃРѕС…СЂР°РЅС‘РЅ: ${err.response?.data?.detail || err.message}`);
                }
            }

            if (errors.length > 0) {
                setError(`РќРµРєРѕС‚РѕСЂС‹Рµ РёР·РјРµРЅРµРЅРёСЏ РЅРµ СЃРѕС…СЂР°РЅРµРЅС‹:\n${errors.join('\n')}`);
            } else {
                setSuccess('РџСЂРѕС„РёР»СЊ Рё РІСЃРµ СЂР°Р·РґРµР»С‹ СѓСЃРїРµС€РЅРѕ СЃРѕС…СЂР°РЅРµРЅС‹!');
            }
        } catch (err) {
            console.error('РћС€РёР±РєР° СЃРѕС…СЂР°РЅРµРЅРёСЏ РїСЂРѕС„РёР»СЏ:', err);
            setError('РќРµ СѓРґР°Р»РѕСЃСЊ СЃРѕС…СЂР°РЅРёС‚СЊ РёР·РјРµРЅРµРЅРёСЏ. РџРѕРїСЂРѕР±СѓР№С‚Рµ РµС‰С‘ СЂР°Р·.');
        } finally {
            setSaving(false);
            setTimeout(() => {
                setSuccess('');
                setError('');
            }, 5000);
        }
    };

    // ------------------------------------------------------------------------
    // РџРћР”РџРРЎРљР
    // ------------------------------------------------------------------------
    const toggleSubscription = (id) => {
        const updated = subscriptions.map(sub =>
            sub.id === id ? { ...sub, active: !sub.active } : sub
        );
        setSubscriptions(updated);
        localStorage.setItem('subscriptions', JSON.stringify(updated));
        setSuccess('РЎС‚Р°С‚СѓСЃ РїРѕРґРїРёСЃРєРё РѕР±РЅРѕРІР»С‘РЅ');
        setError('');
        setTimeout(() => setSuccess(''), 4000);
    };

    // ------------------------------------------------------------------------
    // РџРћРРЎРљ
    // ------------------------------------------------------------------------
    const handleCategoryChange = (cat) => setCategory(cat);
    const handleSearch = () => {
        const input = document.getElementById('searchInputSettings');
        if (input) console.log('РџРѕРёСЃРє:', input.value);
    };
    const handleSearchKeyPress = (e) => {
        if (e.key === 'Enter') handleSearch();
    };

    // ------------------------------------------------------------------------
    // Р Р•РќР”Р•Р 
    // ------------------------------------------------------------------------
    const renderContent = () => {
        switch (activeTab) {
            case 'account':
                return (
                    <div className="tab-content">
                        <h3>РђРєРєР°СѓРЅС‚</h3>
                        {error && <div className="settings-error">{error}</div>}
                        {success && <div className="settings-success">{success}</div>}
                        <form className="settings-form" onSubmit={(e) => e.preventDefault()}>
                            <div className="form-group">
                                <label>РћС‚РѕР±СЂР°Р¶Р°РµРјРѕРµ РёРјСЏ</label>
                                <input
                                    type="text"
                                    name="display_name"
                                    value={userData.display_name || ''}
                                    onChange={handleUserChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={userData.email || ''}
                                    disabled
                                    className="readonly"
                                />
                                <small>Email РЅРµР»СЊР·СЏ РёР·РјРµРЅРёС‚СЊ</small>
                            </div>
                            <div className="form-group">
                                <label>РљРѕРјРїР°РЅРёСЏ</label>
                                <input
                                    type="text"
                                    name="company"
                                    value={userData.company || ''}
                                    onChange={handleUserChange}
                                />
                            </div>
                            <div className="form-group">
                                <label>РўРµРєСѓС‰РёР№ РїР°СЂРѕР»СЊ</label>
                                <input type="password" placeholder="вЂўвЂўвЂўвЂўвЂўвЂўвЂўвЂў" disabled className="readonly" />
                            </div>
                            <div className="form-group">
                                <label>РќРѕРІС‹Р№ РїР°СЂРѕР»СЊ</label>
                                <input type="password" placeholder="вЂўвЂўвЂўвЂўвЂўвЂўвЂўвЂў" disabled className="readonly" />
                            </div>
                            <div className="form-group">
                                <label>РџРѕРґС‚РІРµСЂР¶РґРµРЅРёРµ РїР°СЂРѕР»СЏ</label>
                                <input type="password" placeholder="вЂўвЂўвЂўвЂўвЂўвЂўвЂўвЂў" disabled className="readonly" />
                            </div>
                            <button type="button" className="save-btn" onClick={handleSaveAccount}>
                                РЎРѕС…СЂР°РЅРёС‚СЊ РёР·РјРµРЅРµРЅРёСЏ
                            </button>
                            <button type="button" className="save-btn secondary" style={{ marginTop: '10px' }} disabled>
                                РР·РјРµРЅРёС‚СЊ РїР°СЂРѕР»СЊ (РІ СЂР°Р·СЂР°Р±РѕС‚РєРµ)
                            </button>
                        </form>
                    </div>
                );
            case 'profile':
                return (
                    <div className="tab-content">
                        <h3>РџСЂРѕС„РёР»СЊ</h3>
                        {error && <div className="settings-error" style={{ whiteSpace: 'pre-wrap' }}>{error}</div>}
                        {success && <div className="settings-success">{success}</div>}
                        <form className="settings-form" onSubmit={(e) => e.preventDefault()}>
                            <div className="avatar-row">
                                <div className="avatar-left">
                                    <div className="avatar-preview-rect">
                                        {profileData.avatar ? (
                                            <img src={profileData.avatar} alt="РђРІР°С‚Р°СЂ" />
                                        ) : (
                                            <div className="avatar-placeholder">РќРµС‚ С„РѕС‚Рѕ</div>
                                        )}
                                    </div>
                                    <div className="avatar-actions">
                                        <button
                                            type="button"
                                            className="upload-avatar-btn"
                                            onClick={() => setShowGalleryModal(true)}
                                        >
                                            Р’С‹Р±СЂР°С‚СЊ С„РѕС‚Рѕ
                                        </button>
                                    </div>
                                </div>
                                <div className="avatar-right">
                                    <div className="form-group">
                                        <label>Рћ СЃРµР±Рµ</label>
                                        <textarea
                                            name="about"
                                            value={profileData.about || ''}
                                            onChange={handleProfileChange}
                                            rows="6"
                                            placeholder="Р Р°СЃСЃРєР°Р¶РёС‚Рµ Рѕ СЃРµР±Рµ..."
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="profile-tabs-wrapper">
                                <div className="profile-tabs">
                                    <button className={`profile-tab ${profileTab === 'skills' ? 'active' : ''}`} onClick={() => setProfileTab('skills')}>РќР°РІС‹РєРё</button>
                                    <button className={`profile-tab ${profileTab === 'technologies' ? 'active' : ''}`} onClick={() => setProfileTab('technologies')}>РўРµС…РЅРѕР»РѕРіРёРё</button>
                                    <button className={`profile-tab ${profileTab === 'soft' ? 'active' : ''}`} onClick={() => setProfileTab('soft')}>РџСЂРѕРіСЂР°РјРјРЅРѕРµ РѕР±РµСЃРїРµС‡РµРЅРёРµ</button>
                                    <button className={`profile-tab ${profileTab === 'experience' ? 'active' : ''}`} onClick={() => setProfileTab('experience')}>РћРїС‹С‚ СЂР°Р±РѕС‚С‹</button>
                                    <button className={`profile-tab ${profileTab === 'education' ? 'active' : ''}`} onClick={() => setProfileTab('education')}>РћР±СЂР°Р·РѕРІР°РЅРёРµ</button>
                                </div>
                                <div className="profile-tab-content">
                                    {profileTab === 'skills' && (
                                        <Skills skillsList={skillsList} setSkillsList={setSkillsList} />
                                    )}
                                    {profileTab === 'technologies' && (
                                        <Technology
                                            technologyList={technologyList}
                                            setTechnologyList={setTechnologyList}
                                            baseTechnologies={baseTechnologies}
                                        />
                                    )}
                                    {profileTab === 'soft' && <Soft />}
                                    {profileTab === 'experience' && (
                                        <Experience
                                            experienceList={experienceList}
                                            setExperienceList={setExperienceList}
                                            basePositions={basePositions}
                                            baseCompanies={baseCompanies}
                                        />
                                    )}
                                    {profileTab === 'education' && (
                                        <Education
                                            educationList={educationList}
                                            setEducationList={setEducationList}
                                            baseInstitutions={baseInstitutions}
                                            baseSpecialties={baseSpecialties}
                                        />
                                    )}
                                </div>
                            </div>

                            <button type="button" className="save-btn" onClick={handleSaveProfile} disabled={saving}>
                                {saving ? 'РЎРѕС…СЂР°РЅРµРЅРёРµ...' : 'РЎРѕС…СЂР°РЅРёС‚СЊ РїСЂРѕС„РёР»СЊ'}
                            </button>
                        </form>
                    </div>
                );
            case 'subscriptions':
                return (
                    <div className="tab-content">
                        <h3>РџРѕРґРїРёСЃРєРё</h3>
                        {error && <div className="settings-error">{error}</div>}
                        {success && <div className="settings-success">{success}</div>}
                        <ul className="subscription-list">
                            {subscriptions.map(sub => (
                                <li key={sub.id} className="subscription-item">
                                    <span>{sub.name}</span>
                                    <button className={`sub-toggle ${sub.active ? 'active' : 'inactive'}`} onClick={() => toggleSubscription(sub.id)}>
                                        {sub.active ? 'РћС‚РїРёСЃР°С‚СЊСЃСЏ' : 'РџРѕРґРїРёСЃР°С‚СЊСЃСЏ'}
                                    </button>
                                </li>
                            ))}
                        </ul>
                        <p style={{ marginTop: '20px', color: '#6c8aa6', fontSize: '0.9rem' }}>
                            Р—РґРµСЃСЊ Р±СѓРґСѓС‚ РѕС‚РѕР±СЂР°Р¶Р°С‚СЊСЃСЏ РІР°С€Рё РїРѕРґРїРёСЃРєРё. РџРѕРєР° СЌС‚Рѕ Р·Р°РіР»СѓС€РєР°.
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };

    if (loading) return <div className="main-container">Р—Р°РіСЂСѓР·РєР°...</div>;
    if (!userData) return <div className="main-container">РџРѕР»СЊР·РѕРІР°С‚РµР»СЊ РЅРµ РЅР°Р№РґРµРЅ</div>;

    const avatarUrls = avatarGallery.map(a => a.image);
    const selectedIndex = avatarGallery.findIndex(a => a.id === selectedAvatarId);

    return (
        <div className="settings-page">
            <div className="sticky-search">
                <div className="main-container">
                    <div className="action-bar">
                        <div className="search-wrapper" style={{ flex: 2 }}>
                            <input type="text" id="searchInputSettings" placeholder="РџРѕРёСЃРє С‚РѕРІР°СЂРѕРІ, РґРёР·Р°Р№РЅРµСЂРѕРІ..." onKeyPress={handleSearchKeyPress} />
                            <div className="category-chips">
                                <button className={`cat-chip ${category === 'products' ? 'active' : ''}`} onClick={() => handleCategoryChange('products')}>РўРѕРІР°СЂС‹</button>
                                <button className={`cat-chip ${category === '3dmodels' ? 'active' : ''}`} onClick={() => handleCategoryChange('3dmodels')}>3D РјРѕРґРµР»Рё</button>
                                <button className={`cat-chip ${category === 'people' ? 'active' : ''}`} onClick={() => handleCategoryChange('people')}>Р›СЋРґРё</button>
                                <button className={`cat-chip ${category === 'companies' ? 'active' : ''}`} onClick={() => handleCategoryChange('companies')}>РљРѕРјРїР°РЅРёСЏ</button>
                            </div>
                            <button id="searchBtn" onClick={handleSearch}>
                                <img src={searchIcon} alt="РџРѕРёСЃРє" />
                            </button>
                        </div>
                        <div className="action-icons">
                            <Link to="/basket" className="icon-btn"><img src={cartIcon} alt="РљРѕСЂР·РёРЅР°" /></Link>
                            <button className="icon-btn"><img src={favoriteIcon} alt="РР·Р±СЂР°РЅРЅРѕРµ" /></button>
                            <button className="icon-btn"><img src={ordersIcon} alt="Р—Р°РєР°Р·С‹" /></button>
                            <Link to="/chat" className="icon-btn"><img src={chatIcon} alt="РЎРѕРѕР±С‰РµРЅРёСЏ" /></Link>
                        </div>
                    </div>
                </div>
            </div>

            <div className="main-container settings-layout">
                <div className="settings-content-left">
                    {renderContent()}
                </div>
                <div className="settings-sidebar-right">
                    <div className="sidebar-menu">
                        <button className={`sidebar-btn ${activeTab === 'account' ? 'active' : ''}`} onClick={() => setActiveTab('account')}>РђРєРєР°СѓРЅС‚</button>
                        <button className={`sidebar-btn ${activeTab === 'profile' ? 'active' : ''}`} onClick={() => setActiveTab('profile')}>РџСЂРѕС„РёР»СЊ</button>
                        <button className={`sidebar-btn ${activeTab === 'subscriptions' ? 'active' : ''}`} onClick={() => setActiveTab('subscriptions')}>РџРѕРґРїРёСЃРєРё</button>
                    </div>
                </div>
            </div>

            <AvatarModal
                isOpen={showGalleryModal}
                onClose={() => setShowGalleryModal(false)}
                avatarGallery={avatarUrls}
                selectedIndex={selectedIndex}
                onSelect={handleSelectAvatar}
                onAdd={addAvatarToGallery}
                onRemove={handleRemoveAvatar}
            />
        </div>
    );
};

export default Settings;
