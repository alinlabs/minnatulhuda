import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import Combobox from '../../components/Combobox';
import AsalSekolahCombobox from '../../components/AsalSekolahCombobox';
import { FloatingInput, SendIcon } from './shared';

import { Language, translations } from '../../utils/translations';

export const RegistrationSection: React.FC<{ language?: Language }> = ({ language = 'id' }) => {
    const [provinces, setProvinces] = useState<any[]>([]);
    const [regencies, setRegencies] = useState<any[]>([]);
    const [districts, setDistricts] = useState<any[]>([]);
    const [villages, setVillages] = useState<any[]>([]);
    const [selectedProvId, setSelectedProvId] = useState('');
    const [selectedRegencyId, setSelectedRegencyId] = useState('');
    const [selectedDistrictId, setSelectedDistrictId] = useState('');
    
    const [expandedSections, setExpandedSections] = useState({
        jenjang: true,
        identitas: true,
        orangtua: true,
        alamat: true
    });

    const [formData, setFormData] = useState({
        jenjang: 'mts',
        jurusan: 'TKJ',
        nama: '',
        nisn: '',
        kip: '',
        asalSekolah: '',
        tempatLahir: '',
        tanggalLahir: '',
        namaAyah: '',
        statusAyah: '',
        pekerjaanAyah: '',
        penghasilanAyah: '',
        namaIbu: '',
        statusIbu: '',
        pekerjaanIbu: '',
        penghasilanIbu: '',
        telepon: '',
        telepon2: '',
        email: '', 
        provinsi: '',
        kota: '',
        kecamatan: '',
        desa: '',
        rt: '',
        rw: '',
        alamatDetail: ''
    });

    const formLevels = [
      { value: 'mi', label: 'MI Al-Hikmah' },
      { value: 'mts', label: 'MTsN 2 Purwakarta' },
      { value: 'smp', label: 'SMPBP Minnatul Huda' },
      { value: 'smk', label: 'SMKS IT Minnatul Huda' },
      { value: 'ma', label: 'MA Minnatul Huda' }
    ];

    const formMajors = [
      { value: 'TKJ', label: 'Teknik Komputer & Jaringan (TKJ)' },
      { value: 'Agribisnis', label: 'Agribisnis' },
      { value: 'Akuntansi', label: 'Akuntansi' }
    ];

    const formMajorsMa = [
      { value: 'IPA', label: 'Ilmu Pengetahuan Alam (IPA)' },
      { value: 'IPS', label: 'Ilmu Pengetahuan Sosial (IPS)' }
    ];

    const statusOptions = [
        { value: 'Masih Hidup', label: 'Masih Hidup' },
        { value: 'Meninggal', label: 'Meninggal' }
    ];

    const penghasilanOptions = [
        { value: 'Kurang dari 500.000', label: 'Kurang dari Rp 500.000' },
        { value: 'Kurang dari 1.000.000', label: 'Kurang dari Rp 1.000.000' },
        { value: '1.000.000 - 3.000.000', label: 'Rp 1.000.000 - Rp 3.000.000' },
        { value: 'Lebih dari 3.000.000', label: 'Lebih dari Rp 3.000.000' }
    ];

    const pekerjaanOptions = [
        { id: 'PNS', name: 'PNS' },
        { id: 'TNI/Polri', name: 'TNI/Polri' },
        { id: 'Wiraswasta', name: 'Wiraswasta' },
        { id: 'Petani', name: 'Petani' },
        { id: 'Buruh', name: 'Buruh' },
        { id: 'Karyawan Swasta', name: 'Karyawan Swasta' },
        { id: 'Pedagang', name: 'Pedagang' },
        { id: 'Lainnya', name: 'Lainnya' }
    ];

    useEffect(() => {
        fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
          .then(res => res.json())
          .then(data => setProvinces(data));
    }, []);

    const [loadingRegency, setLoadingRegency] = useState(false);
    const [loadingDistrict, setLoadingDistrict] = useState(false);
    const [loadingVillage, setLoadingVillage] = useState(false);

    useEffect(() => {
    if (selectedProvId) {
        setLoadingRegency(true);
        fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${selectedProvId}.json`)
        .then(res => res.json())
        .then(data => setRegencies(data))
        .finally(() => setLoadingRegency(false));
        setDistricts([]); setVillages([]);
    }
    }, [selectedProvId]);

    useEffect(() => {
    if (selectedRegencyId) {
        setLoadingDistrict(true);
        fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${selectedRegencyId}.json`)
        .then(res => res.json())
        .then(data => setDistricts(data))
        .finally(() => setLoadingDistrict(false));
        setVillages([]);
    }
    }, [selectedRegencyId]);

    useEffect(() => {
    if (selectedDistrictId) {
        setLoadingVillage(true);
        fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${selectedDistrictId}.json`)
        .then(res => res.json())
        .then(data => setVillages(data))
        .finally(() => setLoadingVillage(false));
    }
    }, [selectedDistrictId]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleAddressSelect = (level: string, item: any) => {
        // the item.value is already set in formData by Combobox's onChange
        // we only need to set ID and clear downstream combos
        if (level === 'provinsi') {
            setSelectedProvId(item.id);
            setFormData(prev => ({...prev, kota: '', kecamatan: '', desa: ''}));
        } else if (level === 'kota') {
            setSelectedRegencyId(item.id);
            setFormData(prev => ({...prev, kecamatan: '', desa: ''}));
        } else if (level === 'kecamatan') {
            setSelectedDistrictId(item.id);
            setFormData(prev => ({...prev, desa: ''}));
        }
    };

    const toggleSection = (section: keyof typeof expandedSections) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        const { jenjang, jurusan, nama, nisn, kip, asalSekolah, tempatLahir, tanggalLahir, namaAyah, statusAyah, pekerjaanAyah, penghasilanAyah, namaIbu, statusIbu, pekerjaanIbu, penghasilanIbu, telepon, telepon2, email, provinsi, kota, kecamatan, desa, rt, rw, alamatDetail } = formData;
        
        try {
            const formDataWithDefaults = {
                ...formData,
                didaftarkan: new Date().toISOString(),
                status: 'pendaftar',
                diterima_pada: null
            };

            const tempWorkerUrl = '';
            const saveRes = await fetch(tempWorkerUrl + '/api/register-siswa', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formDataWithDefaults)
            });
            if (!saveRes.ok) {
                console.error("Gagal menyimpan ke database:", await saveRes.text());
            }
        } catch (err) {
            console.error("Error database:", err);
        }

        const fullAddress = `${alamatDetail}, RT ${rt}/RW ${rw}, ${desa}, ${kecamatan}, ${kota}, ${provinsi}`;
        const ttl = `${tempatLahir}, ${tanggalLahir}`;

        const templateParams = {
        to_email: email, 
        reply_to: 'yayasan.minnatulhuda@gmail.com',
        from_name: 'Pondok Pesantren Minnatul Huda',
        subject: `Konfirmasi Pendaftaran: ${nama} (${jenjang.toUpperCase()})`,
        jenjang: jenjang.toUpperCase(),
        jurusan: jenjang === 'smk' ? jurusan : '-',
        nama: nama,
        nisn: nisn,
        ttl: ttl,
        wali: `Ayah: ${namaAyah} (${statusAyah}, ${pekerjaanAyah}, ${penghasilanAyah}) | Ibu: ${namaIbu} (${statusIbu}, ${pekerjaanIbu}, ${penghasilanIbu})`,
        telepon: telepon,
        alamat: fullAddress,
        message: `Pendaftaran Anda telah diterima. Kami akan segera memproses data Anda.\nNomor KIP: ${kip ? kip : '-'}\nAsal Sekolah: ${asalSekolah}\nNo WA 2: ${telepon2}`
        };

        emailjs.send('service_yer158u', 'template_xklzudn', templateParams, 'mNgGPZEPoYywu9liZ')
        .then(() => {
            alert('Formulir berhasil dikirim! Silakan cek email Anda untuk konfirmasi.');
            setFormData({ jenjang: 'mts', jurusan: 'TKJ', nama: '', nisn: '', kip: '', asalSekolah: '', tempatLahir: '', tanggalLahir: '', namaAyah: '', statusAyah: '', pekerjaanAyah: '', penghasilanAyah: '', namaIbu: '', statusIbu: '', pekerjaanIbu: '', penghasilanIbu: '', telepon: '', telepon2: '', email: '', provinsi: '', kota: '', kecamatan: '', desa: '', rt: '', rw: '', alamatDetail: '' });
        }, () => alert('Gagal mengirim formulir. Silakan coba lagi.'));
    };

    return (
        <div id="quick-daftar" className="container mx-auto px-4 sm:px-6 mb-24 mt-8">
            <div className="bg-gradient-to-br from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 rounded-[2.5rem] p-6 md:p-12 shadow-2xl border border-slate-100 dark:border-slate-800 relative group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-100/50 dark:bg-emerald-900/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:scale-110 transition-transform duration-700"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-100/50 dark:bg-blue-900/10 rounded-full blur-3xl -ml-16 -mb-16 animate-pulse"></div>
                
                <div className="relative z-10 text-center mb-10 max-w-4xl mx-auto">
                    <span className="inline-block py-1 px-3 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-bold tracking-widest uppercase mb-4 w-fit shadow-sm">
                        {translations[language].home.quick_daftar_tag}
                    </span>
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-4 leading-tight">
                        {translations[language].home.quick_daftar_title}
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-6 leading-relaxed max-w-2xl mx-auto">
                        {translations[language].home.quick_daftar_desc}
                    </p>
                    <div className="flex justify-center items-center gap-4 bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm p-2 rounded-full w-fit mx-auto border border-white/60 dark:border-slate-700 shadow-sm">
                        <div className="flex -space-x-3 pl-2">
                            {[1,2,3].map(i => (
                                <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-200 overflow-hidden">
                                    <img src={`https://ui-avatars.com/api/?name=Siswa+${i}&background=random`} alt="Siswa" />
                                </div>
                            ))}
                        </div>
                        <div className="text-xs flex flex-col text-slate-500 text-left pr-3">
                            <span className="font-bold text-slate-800 dark:text-slate-200">150+ Pendaftar</span>
                            <span className="text-[10px]">{translations[language].home.current_academic_year}</span>
                        </div>
                    </div>
                </div>

                <form onSubmit={handleSendEmail} className="relative z-10 mt-8 grid grid-cols-1 gap-6">
                        
                    <div className="space-y-6">
                        <h3 className="font-bold text-emerald-800 dark:text-emerald-400 text-lg border-b border-emerald-100 dark:border-emerald-900/30 pb-2 flex items-center gap-2">
                            <span className="w-2 h-6 bg-emerald-500 rounded-full"></span>
                            {translations[language].home.form_step_1}
                        </h3>
                        
                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-300 transition-colors p-4 space-y-4">
                            <div className={`grid grid-cols-1 ${formData.jenjang === 'smk' || formData.jenjang === 'ma' ? 'md:grid-cols-2' : ''} gap-4`}>
                                <Combobox label="Jenjang" name="jenjang" value={formData.jenjang} onChange={handleInputChange} options={formLevels} />
                                {formData.jenjang === 'smk' && (
                                    <div className="animate-fade-in-fast">
                                        <Combobox label="Jurusan" name="jurusan" value={formData.jurusan} onChange={handleInputChange} options={formMajors} />
                                    </div>
                                )}
                                {formData.jenjang === 'ma' && (
                                    <div className="animate-fade-in-fast">
                                        <Combobox label="Jurusan" name="jurusan" value={formData.jurusan} onChange={handleInputChange} options={formMajorsMa} />
                                    </div>
                                )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FloatingInput label="NISN" name="nisn" type="number" value={formData.nisn} onChange={handleInputChange} required />
                                <FloatingInput label="Nomor KIP (Opsional)" name="kip" type="text" value={formData.kip} onChange={handleInputChange} />
                                <AsalSekolahCombobox label="Asal Sekolah" name="asalSekolah" value={formData.asalSekolah} onChange={handleInputChange} required />
                            </div>
                        </div>

                        <h3 className="font-bold text-emerald-800 dark:text-emerald-400 text-lg border-b border-emerald-100 dark:border-emerald-900/30 pb-2 flex items-center gap-2 mt-8">
                            <span className="w-2 h-6 bg-blue-500 rounded-full"></span>
                            {translations[language].home.form_step_2}
                        </h3>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-emerald-300 transition-colors p-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FloatingInput label="Nama Lengkap" name="nama" value={formData.nama} onChange={handleInputChange} required />
                                <FloatingInput label="Tempat Lahir" name="tempatLahir" value={formData.tempatLahir} onChange={handleInputChange} required />
                                <FloatingInput label="Tanggal Lahir" name="tanggalLahir" type="date" value={formData.tanggalLahir} onChange={handleInputChange} required />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <h3 className="font-bold text-emerald-800 dark:text-emerald-400 text-lg border-b border-emerald-100 dark:border-emerald-900/30 pb-2 flex items-center gap-2">
                            <span className="w-2 h-6 bg-amber-500 rounded-full"></span>
                            {translations[language].home.form_step_3}
                        </h3>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-amber-300 transition-colors p-4 space-y-6">
                            
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">{translations[language].home.father_info}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <FloatingInput label="Nama Ayah" name="namaAyah" value={formData.namaAyah} onChange={handleInputChange} required />
                                    <Combobox label="Status Ayah" name="statusAyah" value={formData.statusAyah} onChange={handleInputChange} options={statusOptions} placeholder="Pilih Status" />
                                    <Combobox label="Pekerjaan" name="pekerjaanAyah" value={formData.pekerjaanAyah} onChange={handleInputChange} options={pekerjaanOptions.map(p => ({value: p.name, label: p.name}))} placeholder="Pilih Pekerjaan" />
                                    <Combobox label="Penghasilan" name="penghasilanAyah" value={formData.penghasilanAyah} onChange={handleInputChange} options={penghasilanOptions} placeholder="Pilih Penghasilan" />
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">{translations[language].home.mother_info}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <FloatingInput label="Nama Ibu" name="namaIbu" value={formData.namaIbu} onChange={handleInputChange} required />
                                    <Combobox label="Status Ibu" name="statusIbu" value={formData.statusIbu} onChange={handleInputChange} options={statusOptions} placeholder="Pilih Status" />
                                    <Combobox label="Pekerjaan" name="pekerjaanIbu" value={formData.pekerjaanIbu} onChange={handleInputChange} options={pekerjaanOptions.map(p => ({value: p.name, label: p.name}))} placeholder="Pilih Pekerjaan" />
                                    <Combobox label="Penghasilan" name="penghasilanIbu" value={formData.penghasilanIbu} onChange={handleInputChange} options={penghasilanOptions} placeholder="Pilih Penghasilan" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">{translations[language].home.contact_info}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <FloatingInput label="Nomor WhatsApp" name="telepon" type="number" value={formData.telepon} onChange={handleInputChange} required />
                                    <FloatingInput label="Nomor WhatsApp 2 (Opsional)" name="telepon2" type="number" value={formData.telepon2} onChange={handleInputChange} />
                                    <FloatingInput label="Email Aktif" name="email" type="email" value={formData.email} onChange={handleInputChange} required />
                                </div>
                            </div>
                        </div>

                        <h3 className="font-bold text-emerald-800 dark:text-emerald-400 text-lg border-b border-emerald-100 dark:border-emerald-900/30 pb-2 flex items-center gap-2 mt-8">
                            <span className="w-2 h-6 bg-purple-500 rounded-full"></span>
                            Alamat Lengkap
                        </h3>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm hover:border-purple-300 transition-colors p-4 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                                <Combobox label={loadingRegency ? "Memuat..." : "Provinsi"} name="provinsi" value={formData.provinsi} options={provinces.map(p => ({ value: p.name, label: p.name, id: p.id }))} onChange={handleInputChange} onSelectCallback={(item: any) => handleAddressSelect('provinsi', item)} className="text-xs py-2" />
                                <Combobox label={loadingDistrict ? "Memuat..." : "Kota/Kabupaten"} name="kota" value={formData.kota} options={regencies.map(r => ({ value: r.name, label: r.name, id: r.id }))} onChange={handleInputChange} onSelectCallback={(item: any) => handleAddressSelect('kota', item)} disabled={!selectedProvId} className="text-xs py-2" />
                                <Combobox label={loadingVillage ? "Memuat..." : "Kecamatan"} name="kecamatan" value={formData.kecamatan} options={districts.map(d => ({ value: d.name, label: d.name, id: d.id }))} onChange={handleInputChange} onSelectCallback={(item: any) => handleAddressSelect('kecamatan', item)} disabled={!selectedRegencyId} className="text-xs py-2" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <Combobox label="Desa/Kelurahan" name="desa" value={formData.desa} options={villages.map(v => ({ value: v.name, label: v.name, id: v.id }))} onChange={handleInputChange} onSelectCallback={(item: any) => handleAddressSelect('desa', item)} disabled={!selectedDistrictId} className="text-xs py-2" />
                                <FloatingInput label="RT" name="rt" value={formData.rt} onChange={handleInputChange} type="number" required />
                                <FloatingInput label="RW" name="rw" value={formData.rw} onChange={handleInputChange} type="number" required />
                            </div>
                            <div className="relative w-full">
                                <textarea
                                    id="alamatDetail"
                                    name="alamatDetail"
                                    placeholder=" "
                                    className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-emerald-100/50 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/20 outline-none transition-all resize-none h-24 shadow-sm"
                                    value={formData.alamatDetail}
                                    onChange={handleInputChange}
                                    required
                                ></textarea>
                                <label
                                    htmlFor="alamatDetail"
                                    className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold"
                                >
                                    Detail Alamat (Nama Jalan, Blok, No Rumah)
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="pt-4">
                        <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-emerald-200 dark:shadow-emerald-900/20 transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 text-lg ring-2 ring-emerald-500/50 ring-offset-2 ring-offset-slate-50 dark:ring-offset-slate-900">
                            <SendIcon /> Kirim Pendaftaran
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
