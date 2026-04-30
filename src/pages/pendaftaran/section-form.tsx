import React, { useState, useEffect } from 'react';
import emailjs from '@emailjs/browser';
import { FloatingInput, FloatingSelect, Icons } from './shared';
import AutocompleteInput from '../../components/AutocompleteInput';
import AsalSekolahCombobox from '../../components/AsalSekolahCombobox';

interface FormSectionProps {
  t: any;
  DAFTAR_DATA: any;
}

export const FormSection: React.FC<FormSectionProps> = ({ t, DAFTAR_DATA }) => {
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

  useEffect(() => {
    fetch('https://www.emsifa.com/api-wilayah-indonesia/api/provinces.json')
      .then(res => res.json())
      .then(data => setProvinces(data));
  }, []);

  useEffect(() => {
    if (selectedProvId) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/regencies/${selectedProvId}.json`)
        .then(res => res.json())
        .then(data => setRegencies(data));
      setDistricts([]); setVillages([]);
    }
  }, [selectedProvId]);

  useEffect(() => {
    if (selectedRegencyId) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/districts/${selectedRegencyId}.json`)
        .then(res => res.json())
        .then(data => setDistricts(data));
      setVillages([]);
    }
  }, [selectedRegencyId]);

  useEffect(() => {
    if (selectedDistrictId) {
      fetch(`https://www.emsifa.com/api-wilayah-indonesia/api/villages/${selectedDistrictId}.json`)
        .then(res => res.json())
        .then(data => setVillages(data));
    }
  }, [selectedDistrictId]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
  };

  const handleAddressSelect = (level: 'provinsi' | 'kota' | 'kecamatan' | 'desa', item: any) => {
      if (level === 'provinsi') {
          setSelectedProvId(item.id);
          setFormData(prev => ({...prev, provinsi: item.name, kota: '', kecamatan: '', desa: ''}));
          setSelectedRegencyId(''); setSelectedDistrictId('');
      } else if (level === 'kota') {
          setSelectedRegencyId(item.id);
          setFormData(prev => ({...prev, kota: item.name, kecamatan: '', desa: ''}));
          setSelectedDistrictId('');
      } else if (level === 'kecamatan') {
          setSelectedDistrictId(item.id);
          setFormData(prev => ({...prev, kecamatan: item.name, desa: ''}));
      } else if (level === 'desa') {
          setFormData(prev => ({...prev, desa: item.name}));
      }
  };

  const toggleSection = (section: keyof typeof expandedSections) => {
      setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleSendEmail = async (e: React.FormEvent) => {
      e.preventDefault();
      
      const { jenjang, jurusan, nama, nisn, kip, asalSekolah, tempatLahir, tanggalLahir, namaAyah, statusAyah, pekerjaanAyah, penghasilanAyah, namaIbu, statusIbu, pekerjaanIbu, penghasilanIbu, telepon, telepon2, email, provinsi, kota, kecamatan, desa, rt, rw, alamatDetail } = formData;
      const fullAddress = `${alamatDetail}, RT ${rt}/RW ${rw}, ${desa}, ${kecamatan}, ${kota}, ${provinsi}`;
      const ttl = `${tempatLahir}, ${tanggalLahir}`;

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
        .then((response) => {
           alert('Formulir berhasil dikirim! Silakan cek email Anda untuk konfirmasi.');
           setFormData({
                jenjang: 'mts', jurusan: 'TKJ', nama: '', nisn: '', kip: '', asalSekolah: '', tempatLahir: '', tanggalLahir: '', namaAyah: '', statusAyah: '', pekerjaanAyah: '', penghasilanAyah: '', namaIbu: '', statusIbu: '', pekerjaanIbu: '', penghasilanIbu: '', telepon: '', telepon2: '', email: '', provinsi: '', kota: '', kecamatan: '', desa: '', rt: '', rw: '', alamatDetail: ''
           });
        }, (err) => {
           alert('Gagal mengirim formulir. Silakan coba lagi.');
        });
  };

  const statusOptions = [
      { name: 'Masih Hidup' },
      { name: 'Meninggal' }
  ];

  const penghasilanOptions = [
      { name: 'Kurang dari 500.000' },
      { name: 'Kurang dari 1.000.000' },
      { name: '1.000.000 - 3.000.000' },
      { name: 'Lebih dari 3.000.000' }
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

  return (
    <div className="animate-fade-in-up space-y-8">
      {/* Live Form */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 relative">
         <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 font-lora mb-6 pb-4 border-b border-gray-100 dark:border-slate-800">
             {t.daftar.form_title}
         </h3>

         <form onSubmit={handleSendEmail} className="space-y-4">
              
              {/* 1. Pilih Jenjang */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button type="button" onClick={() => toggleSection('jenjang')} className="w-full flex justify-between items-center p-4 bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <span>1. Identitas Pendidikan</span>
                      <svg className={`w-4 h-4 transition-transform ${expandedSections.jenjang ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  {expandedSections.jenjang && (
                      <div className="p-4 space-y-4 animate-fade-in-fast bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                          <div className={`grid grid-cols-1 ${formData.jenjang === 'smk' || formData.jenjang === 'ma' ? 'md:grid-cols-2' : ''} gap-4`}>
                              <FloatingSelect label="Jenjang" name="jenjang" value={formData.jenjang} onChange={handleInputChange} options={DAFTAR_DATA.form.levels} />
                              {formData.jenjang === 'smk' && (
                                  <div className="animate-fade-in-fast">
                                      <FloatingSelect label="Jurusan" name="jurusan" value={formData.jurusan} onChange={handleInputChange} options={DAFTAR_DATA.form.majors} />
                                  </div>
                              )}
                              {formData.jenjang === 'ma' && (
                                  <div className="animate-fade-in-fast">
                                      <FloatingSelect label="Jurusan" name="jurusan" value={formData.jurusan} onChange={handleInputChange} options={DAFTAR_DATA.form.majors_ma} />
                                  </div>
                              )}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <FloatingInput label={t.form.nisn} name="nisn" type="number" value={formData.nisn} onChange={handleInputChange} required />
                              <FloatingInput label="Nomor KIP (Opsional)" name="kip" type="text" value={formData.kip} onChange={handleInputChange} />
                              <AsalSekolahCombobox label="Asal Sekolah" name="asalSekolah" value={formData.asalSekolah} onChange={handleInputChange} required />
                          </div>
                      </div>
                  )}
              </div>

              {/* 2. Identitas Calon Siswa */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button type="button" onClick={() => toggleSection('identitas')} className="w-full flex justify-between items-center p-4 bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <span>2. Identitas Pribadi Siswa</span>
                      <svg className={`w-4 h-4 transition-transform ${expandedSections.identitas ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  {expandedSections.identitas && (
                      <div className="p-4 animate-fade-in-fast bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <FloatingInput label={t.form.fullname} name="nama" value={formData.nama} onChange={handleInputChange} required />
                              <FloatingInput label={t.form.birth_place} name="tempatLahir" value={formData.tempatLahir} onChange={handleInputChange} required />
                              <FloatingInput label={t.form.birth_date} name="tanggalLahir" type="date" value={formData.tanggalLahir} onChange={handleInputChange} required />
                          </div>
                      </div>
                  )}
              </div>

              {/* 3. Data Orang Tua */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button type="button" onClick={() => toggleSection('orangtua')} className="w-full flex justify-between items-center p-4 bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <span>3. Data Orang Tua</span>
                      <svg className={`w-4 h-4 transition-transform ${expandedSections.orangtua ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  {expandedSections.orangtua && (
                      <div className="p-4 space-y-6 animate-fade-in-fast bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
                          <div className="space-y-4">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">Informasi Ayah</h4>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 z-[80] relative">
                                  <FloatingInput label="Nama Ayah" name="namaAyah" value={formData.namaAyah} onChange={handleInputChange} required />
                                  <AutocompleteInput label="Status Ayah" name="statusAyah" value={formData.statusAyah} options={statusOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, statusAyah: item.name}))} placeholder="Pilih Status" />
                                  <AutocompleteInput label="Pekerjaan" name="pekerjaanAyah" value={formData.pekerjaanAyah} options={pekerjaanOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, pekerjaanAyah: item.name}))} placeholder="Pilih Pekerjaan" />
                                  <AutocompleteInput label="Penghasilan" name="penghasilanAyah" value={formData.penghasilanAyah} options={penghasilanOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, penghasilanAyah: item.name}))} placeholder="Pilih Penghasilan" />
                              </div>
                          </div>
                          
                          <div className="space-y-4 mt-4">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">Informasi Ibu</h4>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 z-[75] relative">
                                  <FloatingInput label="Nama Ibu" name="namaIbu" value={formData.namaIbu} onChange={handleInputChange} required />
                                  <AutocompleteInput label="Status Ibu" name="statusIbu" value={formData.statusIbu} options={statusOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, statusIbu: item.name}))} placeholder="Pilih Status" />
                                  <AutocompleteInput label="Pekerjaan" name="pekerjaanIbu" value={formData.pekerjaanIbu} options={pekerjaanOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, pekerjaanIbu: item.name}))} placeholder="Pilih Pekerjaan" />
                                  <AutocompleteInput label="Penghasilan" name="penghasilanIbu" value={formData.penghasilanIbu} options={penghasilanOptions} onChange={handleInputChange} onSelect={(item) => setFormData(prev => ({ ...prev, penghasilanIbu: item.name}))} placeholder="Pilih Penghasilan" />
                              </div>
                          </div>

                          <div className="space-y-4 mt-4">
                              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 border-b border-slate-100 dark:border-slate-700 pb-2">Kontak</h4>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 z-10 relative">
                                  <FloatingInput label={t.form.whatsapp} name="telepon" type="number" value={formData.telepon} onChange={handleInputChange} required />
                                  <FloatingInput label="Nomor WhatsApp 2 (Opsional)" name="telepon2" type="number" value={formData.telepon2} onChange={handleInputChange} />
                                  <FloatingInput label={t.form.email} name="email" type="email" value={formData.email} onChange={handleInputChange} required />
                              </div>
                          </div>
                      </div>
                  )}
              </div>

              {/* 4. Alamat Lengkap */}
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button type="button" onClick={() => toggleSection('alamat')} className="w-full flex justify-between items-center p-4 bg-slate-100 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200">
                      <span>4. Alamat Lengkap</span>
                      <svg className={`w-4 h-4 transition-transform ${expandedSections.alamat ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </button>
                  {expandedSections.alamat && (
                      <div className="p-4 space-y-4 animate-fade-in-fast bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-50">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 z-[60] relative">
                              <AutocompleteInput label={t.form.province} name="provinsi" value={formData.provinsi} options={provinces} onChange={handleInputChange} onSelect={(item) => handleAddressSelect('provinsi', item)} placeholder="Provinsi" className="text-xs py-2 h-14" />
                              <AutocompleteInput label={t.form.city} name="kota" value={formData.kota} options={regencies} onChange={handleInputChange} onSelect={(item) => handleAddressSelect('kota', item)} disabled={!selectedProvId} placeholder="Kota/Kab" className="text-xs py-2 h-14" />
                              <AutocompleteInput label={t.form.district} name="kecamatan" value={formData.kecamatan} options={districts} onChange={handleInputChange} onSelect={(item) => handleAddressSelect('kecamatan', item)} disabled={!selectedRegencyId} placeholder="Kecamatan" className="text-xs py-2 h-14" />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 z-[55] relative">
                              <AutocompleteInput label={t.form.village} name="desa" value={formData.desa} options={villages} onChange={handleInputChange} onSelect={(item) => handleAddressSelect('desa', item)} disabled={!selectedDistrictId} placeholder="Desa/Kel" className="text-xs py-2 h-14" />
                              <FloatingInput label="RT" name="rt" value={formData.rt} onChange={handleInputChange} type="number" required />
                              <FloatingInput label="RW" name="rw" value={formData.rw} onChange={handleInputChange} type="number" required />
                          </div>
                          <div className="relative w-full z-10">
                              <textarea
                                  id="alamatDetail"
                                  name="alamatDetail"
                                  placeholder=" "
                                  className="peer w-full px-4 pt-6 pb-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-400/40 outline-none transition-all resize-none h-24"
                                  value={formData.alamatDetail}
                                  onChange={handleInputChange}
                                  required
                              ></textarea>
                              <label
                                  htmlFor="alamatDetail"
                                  className="absolute left-4 top-2 text-slate-500 dark:text-slate-400 text-xs font-bold pointer-events-none transition-all duration-200 peer-placeholder-shown:top-4 peer-placeholder-shown:text-base peer-placeholder-shown:font-normal peer-focus:top-2 peer-focus:text-xs peer-focus:text-emerald-500 peer-focus:font-bold"
                              >
                                  {t.form.address_detail}
                              </label>
                          </div>
                      </div>
                  )}
              </div>

              {/* Submit Button */}
              <div className="mt-6 z-10 relative">
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-2 text-lg">
                      <Icons.SendIcon /> {t.home.btn_send_registration}
                  </button>
              </div>

         </form>
      </div>
    </div>
  );
};
