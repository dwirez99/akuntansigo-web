const en = {
  // Common
  common: {
    save: 'Save Changes',
    create: 'Create',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    actions: 'Actions',
    loading: 'Loading...',
    saving: 'Saving...',
    creating: 'Creating...',
    deleting: 'Deleting...',
    signingIn: 'Signing in...',
    signIn: 'Sign in',
    signOut: 'Sign Out',
    noData: 'No data',
    optional: 'Optional',
  },

  // Auth / Login
  auth: {
    signInTitle: 'Sign in to AkuntansiGo',
    signInDescription: 'Enter your email and password to access your account.',
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    password: 'Password',
    passwordPlaceholder: '••••••••',
    signInFailed: 'Sign in failed',
  },

  // Navigation
  nav: {
    overview: 'Overview',
    categories: 'Categories',
    transactions: 'Transactions',
  },

  // Dashboard / Overview
  dashboard: {
    welcomeBack: 'Welcome back',
    signedInAs: 'Signed in as',
    categoriesTitle: 'Categories',
    categoriesDescription: 'Manage your income and expense categories.',
    goToCategories: 'Go to Categories',
    transactionsTitle: 'Transactions',
    transactionsDescription: 'Record and track all your financial transactions.',
    goToTransactions: 'Go to Transactions',
  },

  // Categories
  categories: {
    title: 'Categories',
    description: 'Manage your income and expense categories.',
    addCategory: 'Add Category',
    loadingCategories: 'Loading categories...',
    emptyState: 'No categories yet. Create your first one!',
    name: 'Name',
    categoryDescription: 'Description',
    created: 'Created',
    namePlaceholder: 'e.g. Food & Beverages',
    descriptionPlaceholder: 'Optional description',
    newCategory: 'New Category',
    editCategory: 'Edit Category',
    newCategoryDescription: 'Fill in the details to create a new category.',
    editCategoryDescription: 'Update the category details below.',
    deleteTitle: 'Delete Category',
    deleteDescription: 'Are you sure you want to delete "{name}"? All transactions under this category will also be deleted.',
    createSuccess: 'Category created successfully',
    updateSuccess: 'Category updated successfully',
    deleteSuccess: 'Category deleted',
    createError: 'Failed to create category',
    updateError: 'Failed to update category',
    deleteError: 'Failed to delete category',
    loadError: 'Failed to load categories',
  },

  // Transactions
  transactions: {
    title: 'Transactions',
    description: 'View and manage all your transactions.',
    addTransaction: 'Add Transaction',
    loadingTransactions: 'Loading transactions...',
    emptyState: 'No transactions yet. Record your first one!',
    noCategoriesState: 'Create a category first before adding transactions.',
    date: 'Date',
    type: 'Type',
    category: 'Category',
    transactionDescription: 'Description',
    amount: 'Amount (Rp)',
    income: 'Income',
    expense: 'Expense',
    totalIncome: 'Total Income',
    totalExpense: 'Total Expense',
    balance: 'Balance',
    selectType: 'Select type',
    selectCategory: 'Select category',
    datePlaceholder: 'Select date',
    amountPlaceholder: 'e.g. 50000',
    descriptionPlaceholder: 'Optional note',
    newTransaction: 'New Transaction',
    editTransaction: 'Edit Transaction',
    newTransactionDescription: 'Fill in the details to record a new transaction.',
    editTransactionDescription: 'Update the transaction details below.',
    deleteTitle: 'Delete Transaction',
    deleteDescription: 'Are you sure you want to delete this transaction? This action cannot be undone.',
    createSuccess: 'Transaction created successfully',
    updateSuccess: 'Transaction updated successfully',
    deleteSuccess: 'Transaction deleted',
    createError: 'Failed to create transaction',
    updateError: 'Failed to update transaction',
    deleteError: 'Failed to delete transaction',
    loadError: 'Failed to load data',
  },

  // Delete Confirm
  deleteConfirm: {
    defaultTitle: 'Are you sure?',
    defaultDescription: 'This action cannot be undone.',
  },

  // Language
  language: {
    label: 'Language',
    en: 'English',
    id: 'Bahasa Indonesia',
  },

  // Export
  export: {
    exportData: 'Export',
    exportExcel: 'Export to Excel',
    exportPdf: 'Export to PDF',
    pdfTitle: 'Export to PDF',
    pdfDescription: 'Customize the letterhead and preview before downloading.',
    letterheadSettings: 'Letterhead Settings',
    logo: 'Logo',
    uploadLogo: 'Upload Logo',
    companyName: 'Company / Organization Name',
    companyNamePlaceholder: 'e.g. PT Akuntansi Gorontalo',
    address: 'Address',
    addressPlaceholder: 'Jl. Example No. 123\nCity, Province',
    refreshPreview: 'Refresh Preview',
    preview: 'Preview',
    generating: 'Generating preview...',
    noPreview: 'Preview will appear here.',
    downloadPdf: 'Download PDF',
    reportTitle: 'Transaction Report',
    printedOn: 'Printed on',
    page: 'Page',
  },
}

export default en
