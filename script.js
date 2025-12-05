// 数据结构定义
const categories = {
    income: ['工资', '奖金', '副业', '其他收入'],
    expense: ['餐饮', '交通', '住房', '购物', '娱乐', '医疗', '教育', '人情往来', '其他支出']
};

// 本地存储键名
const STORAGE_KEY = 'finance_records';
const BUDGET_KEY = 'finance_budgets';

// 应用状态
let records = [];
let budgets = {};
let currentFilter = {};

// DOM 元素
const tabBtns = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const addRecordBtn = document.getElementById('add-record-btn');
const addRecordForm = document.getElementById('add-record-form');
const recordForm = document.getElementById('record-form');
const cancelBtn = document.getElementById('cancel-btn');
const recordsTable = document.getElementById('records-table').querySelector('tbody');
const categorySelect = document.getElementById('category');
const typeRadios = document.querySelectorAll('input[name="type"]');
const filterMonth = document.getElementById('filter-month');
const filterType = document.getElementById('filter-type');
const filterCategory = document.getElementById('filter-category');
const resetFilter = document.getElementById('reset-filter');
const totalIncome = document.getElementById('total-income');
const totalExpense = document.getElementById('total-expense');
const totalBalance = document.getElementById('total-balance');
const modal = document.getElementById('modal');
const closeModal = document.getElementById('close-modal');

// 初始化应用
function init() {
    // 从本地存储加载数据
    loadData();
    
    // 设置事件监听器
    setupEventListeners();
    
    // 初始化表单
    initForm();
    
    // 生成筛选选项
    generateFilterOptions();
    
    // 渲染记录
    renderRecords();
    
    // 初始化其他模块
    initSummaryModule();
    initTrendModule();
    initBudgetModule();
}

// 从本地存储加载数据
function loadData() {
    const savedRecords = localStorage.getItem(STORAGE_KEY);
    const savedBudgets = localStorage.getItem(BUDGET_KEY);
    
    records = savedRecords ? JSON.parse(savedRecords) : [];
    budgets = savedBudgets ? JSON.parse(savedBudgets) : {
        monthly: {},
        quarterly: {},
        yearly: {}
    };
    
    // 如果没有预算数据，初始化默认预算
    if (Object.keys(budgets.monthly).length === 0) {
        initDefaultBudgets();
    }
}

// 初始化默认预算
function initDefaultBudgets() {
    const defaultMonthlyBudget = {
        '餐饮': 2000,
        '交通': 500,
        '住房': 3000,
        '购物': 1000,
        '娱乐': 800,
        '医疗': 500,
        '教育': 1000,
        '人情往来': 500,
        '其他支出': 500
    };
    
    budgets.monthly = defaultMonthlyBudget;
    saveBudgets();
}

// 保存记录到本地存储
function saveRecords() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 保存预算到本地存储
function saveBudgets() {
    localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
}

// 设置事件监听器
function setupEventListeners() {
    // 标签切换
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.dataset.tab;
            switchTab(targetTab);
        });
    });
    
    // 添加记录按钮
    addRecordBtn.addEventListener('click', () => {
        addRecordForm.style.display = 'block';
        // 设置默认日期为今天
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('date').value = today;
    });
    
    // 取消按钮
    cancelBtn.addEventListener('click', () => {
        addRecordForm.style.display = 'none';
        recordForm.reset();
        // 重置分类选项
        updateCategoryOptions('income');
    });
    
    // 表单提交
    recordForm.addEventListener('submit', handleRecordSubmit);
    
    // 类型切换时更新分类选项
    typeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            updateCategoryOptions(e.target.value);
        });
    });
    
    // 筛选条件变化
    filterMonth.addEventListener('change', applyFilter);
    filterType.addEventListener('change', applyFilter);
    filterCategory.addEventListener('change', applyFilter);
    resetFilter.addEventListener('click', resetFilters);
    
    // 模态框关闭
    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    // 点击模态框外部关闭
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// 初始化表单
function initForm() {
    // 设置默认日期为今天
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;
    
    // 初始化分类选项
    updateCategoryOptions('income');
}

// 更新分类选项
function updateCategoryOptions(type) {
    categorySelect.innerHTML = '';
    categories[type].forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categorySelect.appendChild(option);
    });
}

// 切换标签
function switchTab(tabName) {
    // 更新标签按钮状态
    tabBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    
    // 更新内容显示
    tabContents.forEach(content => {
        content.classList.toggle('active', content.id === tabName);
    });
    
    // 根据标签更新数据
    if (tabName === 'summary') {
        renderSummary();
    } else if (tabName === 'trend') {
        renderTrend();
    } else if (tabName === 'budget') {
        renderBudget();
    }
}

// 处理记录提交
function handleRecordSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(recordForm);
    const record = {
        id: Date.now().toString(),
        date: formData.get('date'),
        type: formData.get('type'),
        category: formData.get('category'),
        amount: parseFloat(formData.get('amount')),
        paymentMethod: formData.get('paymentMethod'),
        description: formData.get('description'),
        remark: formData.get('remark')
    };
    
    // 添加记录
    records.push(record);
    
    // 保存到本地存储
    saveRecords();
    
    // 刷新记录列表
    renderRecords();
    
    // 重置表单
    recordForm.reset();
    addRecordForm.style.display = 'none';
    updateCategoryOptions('income');
    
    // 更新筛选选项
    generateFilterOptions();
}

// 生成筛选选项
function generateFilterOptions() {
    // 生成月份选项
    const months = new Set();
    records.forEach(record => {
        months.add(record.date.substring(0, 7)); // YYYY-MM
    });
    
    // 清空现有选项
    filterMonth.innerHTML = '<option value="">全部</option>';
    
    // 添加月份选项
    Array.from(months).sort().forEach(month => {
        const option = document.createElement('option');
        option.value = month;
        option.textContent = month;
        filterMonth.appendChild(option);
    });
    
    // 生成分类选项
    const allCategories = [...categories.income, ...categories.expense];
    filterCategory.innerHTML = '<option value="">全部</option>';
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        filterCategory.appendChild(option);
    });
}

// 应用筛选
function applyFilter() {
    currentFilter = {
        month: filterMonth.value,
        type: filterType.value,
        category: filterCategory.value
    };
    renderRecords();
}

// 重置筛选
function resetFilters() {
    filterMonth.value = '';
    filterType.value = '';
    filterCategory.value = '';
    currentFilter = {};
    renderRecords();
}

// 获取筛选后的记录
function getFilteredRecords() {
    return records.filter(record => {
        const matchesMonth = !currentFilter.month || record.date.startsWith(currentFilter.month);
        const matchesType = !currentFilter.type || record.type === currentFilter.type;
        const matchesCategory = !currentFilter.category || record.category === currentFilter.category;
        return matchesMonth && matchesType && matchesCategory;
    });
}

// 渲染记录列表
function renderRecords() {
    const filteredRecords = getFilteredRecords();
    recordsTable.innerHTML = '';
    
    filteredRecords.forEach((record, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${record.date}</td>
            <td>${record.type === 'income' ? '收入' : '支出'}</td>
            <td>${record.category}</td>
            <td class="amount ${record.type === 'income' ? 'income' : 'expense'}">
                ${record.type === 'income' ? '+' : '-'}
                ${record.amount.toFixed(2)}
            </td>
            <td>${record.paymentMethod}</td>
            <td>${record.description}</td>
            <td>${record.remark || '-'}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-edit" onclick="editRecord('${record.id}')">编辑</button>
                    <button class="btn-delete" onclick="deleteRecord('${record.id}')">删除</button>
                </div>
            </td>
        `;
        recordsTable.appendChild(row);
    });
    
    // 更新合计
    updateTotals(filteredRecords);
}

// 更新合计
function updateTotals(records) {
    const income = records
        .filter(r => r.type === 'income')
        .reduce((sum, r) => sum + r.amount, 0);
    
    const expense = records
        .filter(r => r.type === 'expense')
        .reduce((sum, r) => sum + r.amount, 0);
    
    const balance = income - expense;
    
    totalIncome.textContent = `收入总计：${income.toFixed(2)}`;
    totalExpense.textContent = `支出总计：${expense.toFixed(2)}`;
    totalBalance.textContent = `本月结余：${balance.toFixed(2)}`;
}

// 编辑记录
function editRecord(id) {
    const record = records.find(r => r.id === id);
    if (!record) return;
    
    // 显示编辑表单
    modal.style.display = 'block';
    document.getElementById('modal-title').textContent = '编辑记录';
    
    // 生成编辑表单
    const modalBody = document.querySelector('.modal-body');
    modalBody.innerHTML = `
        <form id="edit-form">
            <input type="hidden" name="id" value="${record.id}">
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-date">日期</label>
                    <input type="date" id="edit-date" name="date" value="${record.date}" required>
                </div>
                <div class="form-group">
                    <label>收支类型</label>
                    <div class="radio-group">
                        <label><input type="radio" name="type" value="income" ${record.type === 'income' ? 'checked' : ''}> 收入</label>
                        <label><input type="radio" name="type" value="expense" ${record.type === 'expense' ? 'checked' : ''}> 支出</label>
                    </div>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-category">分类</label>
                    <select id="edit-category" name="category" required>
                        ${categories[record.type].map(cat => 
                            `<option value="${cat}" ${record.category === cat ? 'selected' : ''}>${cat}</option>`
                        ).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-amount">金额（元）</label>
                    <input type="number" id="edit-amount" name="amount" step="0.01" min="0" value="${record.amount}" required>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="edit-payment-method">支付方式</label>
                    <select id="edit-payment-method" name="paymentMethod">
                        <option value="现金" ${record.paymentMethod === '现金' ? 'selected' : ''}>现金</option>
                        <option value="微信" ${record.paymentMethod === '微信' ? 'selected' : ''}>微信</option>
                        <option value="支付宝" ${record.paymentMethod === '支付宝' ? 'selected' : ''}>支付宝</option>
                        <option value="银行卡" ${record.paymentMethod === '银行卡' ? 'selected' : ''}>银行卡</option>
                        <option value="信用卡" ${record.paymentMethod === '信用卡' ? 'selected' : ''}>信用卡</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="edit-description">对方 / 用途</label>
                    <input type="text" id="edit-description" name="description" value="${record.description}">
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group full-width">
                    <label for="edit-remark">备注（可选）</label>
                    <textarea id="edit-remark" name="remark" rows="2">${record.remark}</textarea>
                </div>
            </div>
            
            <div class="form-actions">
                <button type="submit" class="btn-primary">保存</button>
                <button type="button" class="btn-secondary" onclick="modal.style.display='none'">取消</button>
            </div>
        </form>
    `;
    
    // 添加编辑表单提交事件
    document.getElementById('edit-form').addEventListener('submit', handleEditSubmit);
    
    // 添加类型切换事件
    const editTypeRadios = modalBody.querySelectorAll('input[name="type"]');
    editTypeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            updateEditCategoryOptions(e.target.value);
        });
    });
}

// 更新编辑表单的分类选项
function updateEditCategoryOptions(type) {
    const editCategorySelect = document.getElementById('edit-category');
    editCategorySelect.innerHTML = '';
    categories[type].forEach(category => {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        editCategorySelect.appendChild(option);
    });
}

// 处理编辑提交
function handleEditSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const recordId = formData.get('id');
    const updatedRecord = {
        id: recordId,
        date: formData.get('date'),
        type: formData.get('type'),
        category: formData.get('category'),
        amount: parseFloat(formData.get('amount')),
        paymentMethod: formData.get('paymentMethod'),
        description: formData.get('description'),
        remark: formData.get('remark')
    };
    
    // 更新记录
    const index = records.findIndex(r => r.id === recordId);
    if (index !== -1) {
        records[index] = updatedRecord;
    }
    
    // 保存到本地存储
    saveRecords();
    
    // 刷新记录列表
    renderRecords();
    
    // 关闭模态框
    modal.style.display = 'none';
    
    // 更新筛选选项
    generateFilterOptions();
}

// 删除记录
function deleteRecord(id) {
    if (confirm('确定要删除这条记录吗？')) {
        records = records.filter(r => r.id !== id);
        saveRecords();
        renderRecords();
        generateFilterOptions();
    }
}

// 初始化汇总模块
function initSummaryModule() {
    // 生成月份选项
    const summaryMonth = document.getElementById('summary-month');
    const months = new Set(['']); // 包含空选项
    
    records.forEach(record => {
        months.add(record.date.substring(0, 7));
    });
    
    Array.from(months).sort().forEach(month => {
        const option = document.createElement('option');
        option.value = month || '';
        option.textContent = month || '全部';
        summaryMonth.appendChild(option);
    });
    
    // 添加月份变化事件
    summaryMonth.addEventListener('change', renderSummary);
}

// 渲染汇总
function renderSummary() {
    const selectedMonth = document.getElementById('summary-month').value;
    const filteredRecords = selectedMonth ? 
        records.filter(r => r.date.startsWith(selectedMonth)) : records;
    
    // 计算收入汇总
    const incomeSummary = calculateSummary(filteredRecords, 'income');
    // 计算支出汇总
    const expenseSummary = calculateSummary(filteredRecords, 'expense');
    
    // 渲染收入汇总
    renderIncomeSummary(incomeSummary);
    // 渲染支出汇总
    renderExpenseSummary(expenseSummary);
}

// 计算汇总
function calculateSummary(records, type) {
    const summary = {};
    records.filter(r => r.type === type).forEach(record => {
        summary[record.category] = (summary[record.category] || 0) + record.amount;
    });
    return summary;
}

// 渲染收入汇总
function renderIncomeSummary(summary) {
    const tbody = document.getElementById('income-summary-body');
    tbody.innerHTML = '';
    
    let total = 0;
    categories.income.forEach(category => {
        const amount = summary[category] || 0;
        total += amount;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${category}</td>
            <td>${amount.toFixed(2)}</td>
            <td>${total > 0 ? ((amount / total) * 100).toFixed(1) + '%' : '0%'}</td>
        `;
        tbody.appendChild(row);
    });
    
    // 更新总计
    document.getElementById('income-total').textContent = total.toFixed(2);
}

// 渲染支出汇总
function renderExpenseSummary(summary) {
    const tbody = document.getElementById('expense-summary-body');
    tbody.innerHTML = '';
    
    let total = 0;
    categories.expense.forEach(category => {
        const amount = summary[category] || 0;
        total += amount;
        const budget = budgets.monthly[category] || 0;
        const diff = amount - budget;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${category}</td>
            <td>${amount.toFixed(2)}</td>
            <td>${total > 0 ? ((amount / total) * 100).toFixed(1) + '%' : '0%'}</td>
            <td>${budget.toFixed(2)}</td>
            <td class="${diff > 0 ? 'over' : 'under'}">
                ${diff > 0 ? '超支 ' + diff.toFixed(2) : '结余 ' + Math.abs(diff).toFixed(2)}
            </td>
        `;
        tbody.appendChild(row);
    });
    
    // 更新总计
    const totalBudget = Object.values(budgets.monthly).reduce((sum, budget) => sum + budget, 0);
    document.getElementById('expense-total').textContent = total.toFixed(2);
    document.getElementById('budget-total').textContent = totalBudget.toFixed(2);
    document.getElementById('budget-diff').textContent = (total - totalBudget).toFixed(2);
}

// 初始化趋势模块
function initTrendModule() {
    // 生成年份选项
    const trendYear = document.getElementById('trend-year');
    const years = new Set(['']); // 包含空选项
    
    records.forEach(record => {
        years.add(record.date.substring(0, 4));
    });
    
    Array.from(years).sort().forEach(year => {
        const option = document.createElement('option');
        option.value = year || '';
        option.textContent = year || '全部';
        trendYear.appendChild(option);
    });
    
    // 添加年份变化事件
    trendYear.addEventListener('change', renderTrend);
}

// 渲染趋势
function renderTrend() {
    const selectedYear = document.getElementById('trend-year').value;
    let filteredRecords = records;
    
    if (selectedYear) {
        filteredRecords = records.filter(r => r.date.startsWith(selectedYear));
    }
    
    // 按月份分组
    const monthlyData = {};
    for (let i = 1; i <= 12; i++) {
        const monthKey = selectedYear ? `${selectedYear}-${i.toString().padStart(2, '0')}` : i;
        monthlyData[monthKey] = { income: 0, expense: 0, balance: 0 };
    }
    
    filteredRecords.forEach(record => {
        const month = selectedYear ? record.date.substring(0, 7) : parseInt(record.date.substring(5, 7));
        if (record.type === 'income') {
            monthlyData[month].income += record.amount;
        } else {
            monthlyData[month].expense += record.amount;
        }
    });
    
    // 计算月度结余和累计结余
    let cumulativeBalance = 0;
    Object.keys(monthlyData).forEach(month => {
        monthlyData[month].balance = monthlyData[month].income - monthlyData[month].expense;
        cumulativeBalance += monthlyData[month].balance;
        monthlyData[month].cumulativeBalance = cumulativeBalance;
    });
    
    // 渲染趋势图
    renderTrendChart(monthlyData, selectedYear);
    
    // 渲染趋势表格
    renderTrendTable(monthlyData, selectedYear);
}

// 渲染趋势图
function renderTrendChart(data, year) {
    const chart = document.getElementById('trend-chart');
    chart.innerHTML = '<p>趋势图可视化 - 请使用现代浏览器查看</p>';
    // 这里可以添加更复杂的图表实现
}

// 渲染趋势表格
function renderTrendTable(data, year) {
    const tbody = document.getElementById('trend-table-body');
    tbody.innerHTML = '';
    
    let yearlyIncome = 0;
    let yearlyExpense = 0;
    let yearlyBalance = 0;
    let cumulativeBalance = 0;
    
    for (let i = 1; i <= 12; i++) {
        const monthKey = year ? `${year}-${i.toString().padStart(2, '0')}` : i;
        const monthData = data[monthKey];
        
        yearlyIncome += monthData.income;
        yearlyExpense += monthData.expense;
        yearlyBalance += monthData.balance;
        cumulativeBalance = monthData.cumulativeBalance;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${i}月</td>
            <td>${monthData.income.toFixed(2)}</td>
            <td>${monthData.expense.toFixed(2)}</td>
            <td>${monthData.balance.toFixed(2)}</td>
            <td>${cumulativeBalance.toFixed(2)}</td>
            <td></td>
        `;
        tbody.appendChild(row);
    }
    
    // 更新年度总计
    document.getElementById('yearly-income').textContent = yearlyIncome.toFixed(2);
    document.getElementById('yearly-expense').textContent = yearlyExpense.toFixed(2);
    document.getElementById('yearly-balance').textContent = yearlyBalance.toFixed(2);
    document.getElementById('cumulative-balance').textContent = cumulativeBalance.toFixed(2);
}

// 初始化预算模块
function initBudgetModule() {
    // 添加预算周期变化事件
    document.getElementById('budget-period').addEventListener('change', renderBudget);
}

// 渲染预算
function renderBudget() {
    const period = document.getElementById('budget-period').value;
    const tbody = document.getElementById('budget-table-body');
    tbody.innerHTML = '';
    
    let totalBudget = 0;
    let totalActual = 0;
    let totalRemaining = 0;
    let totalOverspent = 0;
    
    // 计算实际支出
    const currentDate = new Date();
    const currentMonth = currentDate.getFullYear() + '-' + (currentDate.getMonth() + 1).toString().padStart(2, '0');
    const actualExpenses = calculateSummary(records.filter(r => r.date.startsWith(currentMonth)), 'expense');
    
    // 渲染预算行
    categories.expense.forEach(category => {
        const budget = budgets[period][category] || 0;
        const actual = actualExpenses[category] || 0;
        const remaining = budget - actual;
        const overspent = Math.max(0, actual - budget);
        
        totalBudget += budget;
        totalActual += actual;
        totalRemaining += remaining;
        totalOverspent += overspent;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${category}</td>
            <td>${budget.toFixed(2)}</td>
            <td>${actual.toFixed(2)}</td>
            <td class="${remaining >= 0 ? 'positive' : 'negative'}">${remaining.toFixed(2)}</td>
            <td class="${overspent > 0 ? 'negative' : 'positive'}">${overspent.toFixed(2)}</td>
            <td><button class="btn-edit" onclick="editBudget('${period}', '${category}')">编辑</button></td>
        `;
        tbody.appendChild(row);
    });
    
    // 更新总计
    document.getElementById('total-budget').textContent = totalBudget.toFixed(2);
    document.getElementById('total-actual').textContent = totalActual.toFixed(2);
    document.getElementById('total-remaining').textContent = totalRemaining.toFixed(2);
    document.getElementById('total-overspent').textContent = totalOverspent.toFixed(2);
}

// 编辑预算
function editBudget(period, category) {
    const currentBudget = budgets[period][category] || 0;
    
    const newBudget = prompt(`请输入${category}的${period === 'monthly' ? '月度' : period === 'quarterly' ? '季度' : '年度'}预算：`, currentBudget);
    
    if (newBudget !== null) {
        const budgetValue = parseFloat(newBudget);
        if (!isNaN(budgetValue)) {
            if (!budgets[period]) {
                budgets[period] = {};
            }
            budgets[period][category] = budgetValue;
            saveBudgets();
            renderBudget();
        }
    }
}

// 页面加载完成后初始化
window.addEventListener('DOMContentLoaded', init);

// 添加全局样式
const style = document.createElement('style');
style.textContent = `
    .amount.income { color: #27ae60; font-weight: bold; }
    .amount.expense { color: #e74c3c; font-weight: bold; }
    .positive { color: #27ae60; }
    .negative { color: #e74c3c; }
    .over { color: #e74c3c; font-weight: bold; }
    .under { color: #27ae60; font-weight: bold; }
`;
document.head.appendChild(style);

// 注册Service Worker，启用PWA功能
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./service-worker.js')
            .then((registration) => {
                console.log('Service Worker 注册成功:', registration.scope);
            })
            .catch((error) => {
                console.log('Service Worker 注册失败:', error);
            });
    });
}