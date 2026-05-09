const id = {
  // Umum
  common: {
    save: 'Simpan Perubahan',
    create: 'Buat',
    cancel: 'Batal',
    delete: 'Hapus',
    edit: 'Ubah',
    actions: 'Aksi',
    loading: 'Memuat...',
    saving: 'Menyimpan...',
    creating: 'Membuat...',
    deleting: 'Menghapus...',
    signingIn: 'Masuk...',
    signIn: 'Masuk',
    signOut: 'Keluar',
    noData: 'Tidak ada data',
    optional: 'Opsional',
  },

  // Autentikasi / Login
  auth: {
    signInTitle: 'Masuk ke AkuntansiGo',
    signInDescription: 'Masukkan email dan kata sandi untuk mengakses akun Anda.',
    email: 'Email',
    emailPlaceholder: 'anda@contoh.com',
    password: 'Kata Sandi',
    passwordPlaceholder: '••••••••',
    signInFailed: 'Gagal masuk',
  },

  // Navigasi
  nav: {
    overview: 'Ringkasan',
    categories: 'Kategori',
    transactions: 'Transaksi',
  },

  // Dasbor / Ringkasan
  dashboard: {
    welcomeBack: 'Selamat datang kembali',
    signedInAs: 'Masuk sebagai',
    categoriesTitle: 'Kategori',
    categoriesDescription: 'Kelola kategori pemasukan dan pengeluaran Anda.',
    goToCategories: 'Ke Kategori',
    transactionsTitle: 'Transaksi',
    transactionsDescription: 'Catat dan lacak semua transaksi keuangan Anda.',
    goToTransactions: 'Ke Transaksi',
  },

  // Kategori
  categories: {
    title: 'Kategori',
    description: 'Kelola kategori pemasukan dan pengeluaran Anda.',
    addCategory: 'Tambah Kategori',
    loadingCategories: 'Memuat kategori...',
    emptyState: 'Belum ada kategori. Buat yang pertama!',
    name: 'Nama',
    categoryDescription: 'Deskripsi',
    created: 'Dibuat',
    namePlaceholder: 'cth. Makanan & Minuman',
    descriptionPlaceholder: 'Deskripsi opsional',
    newCategory: 'Kategori Baru',
    editCategory: 'Ubah Kategori',
    newCategoryDescription: 'Isi detail untuk membuat kategori baru.',
    editCategoryDescription: 'Perbarui detail kategori di bawah ini.',
    deleteTitle: 'Hapus Kategori',
    deleteDescription: 'Apakah Anda yakin ingin menghapus "{name}"? Semua transaksi di bawah kategori ini juga akan dihapus.',
    createSuccess: 'Kategori berhasil dibuat',
    updateSuccess: 'Kategori berhasil diperbarui',
    deleteSuccess: 'Kategori dihapus',
    createError: 'Gagal membuat kategori',
    updateError: 'Gagal memperbarui kategori',
    deleteError: 'Gagal menghapus kategori',
    loadError: 'Gagal memuat kategori',
  },

  // Transaksi
  transactions: {
    title: 'Transaksi',
    description: 'Lihat dan kelola semua transaksi Anda.',
    addTransaction: 'Tambah Transaksi',
    loadingTransactions: 'Memuat transaksi...',
    emptyState: 'Belum ada transaksi. Catat yang pertama!',
    noCategoriesState: 'Buat kategori terlebih dahulu sebelum menambahkan transaksi.',
    date: 'Tanggal',
    type: 'Tipe',
    category: 'Kategori',
    transactionDescription: 'Deskripsi',
    amount: 'Jumlah (Rp)',
    income: 'Pemasukan',
    expense: 'Pengeluaran',
    totalIncome: 'Total Pemasukan',
    totalExpense: 'Total Pengeluaran',
    balance: 'Saldo',
    selectType: 'Pilih tipe',
    selectCategory: 'Pilih kategori',
    datePlaceholder: 'Pilih tanggal',
    amountPlaceholder: 'cth. 50000',
    descriptionPlaceholder: 'Catatan opsional',
    newTransaction: 'Transaksi Baru',
    editTransaction: 'Ubah Transaksi',
    newTransactionDescription: 'Isi detail untuk mencatat transaksi baru.',
    editTransactionDescription: 'Perbarui detail transaksi di bawah ini.',
    deleteTitle: 'Hapus Transaksi',
    deleteDescription: 'Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini tidak dapat dibatalkan.',
    createSuccess: 'Transaksi berhasil dibuat',
    updateSuccess: 'Transaksi berhasil diperbarui',
    deleteSuccess: 'Transaksi dihapus',
    createError: 'Gagal membuat transaksi',
    updateError: 'Gagal memperbarui transaksi',
    deleteError: 'Gagal menghapus transaksi',
    loadError: 'Gagal memuat data',
  },

  // Konfirmasi Hapus
  deleteConfirm: {
    defaultTitle: 'Apakah Anda yakin?',
    defaultDescription: 'Tindakan ini tidak dapat dibatalkan.',
  },

  // Bahasa
  language: {
    label: 'Bahasa',
    en: 'English',
    id: 'Bahasa Indonesia',
  },

  // Ekspor
  export: {
    exportData: 'Ekspor',
    exportExcel: 'Ekspor ke Excel',
    exportPdf: 'Ekspor ke PDF',
    pdfTitle: 'Ekspor ke PDF',
    pdfDescription: 'Sesuaikan kop surat dan pratinjau sebelum mengunduh.',
    letterheadSettings: 'Pengaturan Kop Surat',
    logo: 'Logo',
    uploadLogo: 'Unggah Logo',
    companyName: 'Nama Perusahaan / Organisasi',
    companyNamePlaceholder: 'cth. PT Akuntansi Gorontalo',
    address: 'Alamat',
    addressPlaceholder: 'Jl. Contoh No. 123\nKota, Provinsi',
    refreshPreview: 'Muat Ulang Pratinjau',
    preview: 'Pratinjau',
    generating: 'Membuat pratinjau...',
    noPreview: 'Pratinjau akan muncul di sini.',
    downloadPdf: 'Unduh PDF',
    reportTitle: 'Laporan Transaksi',
    printedOn: 'Dicetak pada',
    page: 'Halaman',
  },
}

export default id
