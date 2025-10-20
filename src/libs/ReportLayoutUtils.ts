import type {OnyxEntry} from 'react-native-onyx';
import CONST from '@src/CONST';
import type {GroupedTransactions, ReportLayoutGroupBy} from '@src/types/onyx';
import type Report from '@src/types/onyx/Report';
import type Transaction from '@src/types/onyx/Transaction';
import * as CurrencyUtils from './CurrencyUtils';
import * as Localize from './Localize';
import * as TransactionUtils from './TransactionUtils';

/**
 * Determines if the report layout option should be shown
 * @returns Whether the report has 2 or more transactions
 */
function shouldShowReportLayoutOption(transactions: Transaction[]): boolean {
    return transactions.length >= 2;
}

/**
 * Groups transactions by category
 * @returns Array of grouped transactions with totals, sorted by amount (descending)
 */
function groupTransactionsByCategory(transactions: Transaction[], report: OnyxEntry<Report>): GroupedTransactions[] {
    if (!report) {
        return [];
    }

    const groups = new Map<string, Transaction[]>();

    // Group transactions by category
    transactions.forEach((transaction) => {
        const category = TransactionUtils.getCategory(transaction);
        const categoryKey = category || '';

        if (!groups.has(categoryKey)) {
            groups.set(categoryKey, []);
        }
        groups.get(categoryKey)?.push(transaction);
    });

    // Convert to GroupedTransactions array
    const result: GroupedTransactions[] = [];
    groups.forEach((transactionList, categoryKey) => {
        const displayName = categoryKey || Localize.translateLocal('search.noCategory');

        // Calculate total amount for the group
        const totalAmount = transactionList.reduce((sum, transaction) => {
            const amount = TransactionUtils.getAmount(transaction, report.reportID !== transaction.reportID);
            return sum + amount;
        }, 0);

        result.push({
            groupName: displayName,
            groupKey: categoryKey,
            transactions: transactionList,
            totalAmount,
            isExpanded: true, // Default to expanded
        });
    });

    // Sort groups by total amount (descending)
    return result.sort((a, b) => Math.abs(b.totalAmount) - Math.abs(a.totalAmount));
}

/**
 * Groups transactions by tag
 * @returns Array of grouped transactions with totals, sorted by amount (descending)
 */
function groupTransactionsByTag(transactions: Transaction[], report: OnyxEntry<Report>): GroupedTransactions[] {
    if (!report) {
        return [];
    }

    const groups = new Map<string, Transaction[]>();

    // Group transactions by tag
    transactions.forEach((transaction) => {
        const tag = TransactionUtils.getTag(transaction);
        const tagKey = tag || '';

        if (!groups.has(tagKey)) {
            groups.set(tagKey, []);
        }
        groups.get(tagKey)?.push(transaction);
    });

    // Convert to GroupedTransactions array
    const result: GroupedTransactions[] = [];
    groups.forEach((transactionList, tagKey) => {
        const displayName = tagKey || Localize.translateLocal('search.noTag');

        // Calculate total amount for the group
        const totalAmount = transactionList.reduce((sum, transaction) => {
            const amount = TransactionUtils.getAmount(transaction, report.reportID !== transaction.reportID);
            return sum + amount;
        }, 0);

        result.push({
            groupName: displayName,
            groupKey: tagKey,
            transactions: transactionList,
            totalAmount,
            isExpanded: true, // Default to expanded
        });
    });

    // Sort groups by total amount (descending)
    return result.sort((a, b) => Math.abs(b.totalAmount) - Math.abs(a.totalAmount));
}

/**
 * Calculates the total amount for a group of transactions
 * @returns Total amount for all transactions in the group
 */
function calculateGroupTotal(transactions: Transaction[], report: OnyxEntry<Report>): number {
    if (!report) {
        return 0;
    }

    return transactions.reduce((sum, transaction) => {
        const amount = TransactionUtils.getAmount(transaction, report.reportID !== transaction.reportID);
        return sum + amount;
    }, 0);
}

/**
 * Checks if there is only one group after grouping
 * @returns Whether only one group exists (indicates group headers should be hidden)
 */
function hasOnlyOneGroup(groups: GroupedTransactions[]): boolean {
    return groups.length === 1;
}

/**
 * Groups transactions based on the current group-by preference
 * @returns Array of grouped transactions based on the groupBy parameter
 */
function groupTransactions(transactions: Transaction[], report: OnyxEntry<Report>, groupBy: ReportLayoutGroupBy): GroupedTransactions[] {
    if (groupBy === CONST.REPORT_LAYOUT.GROUP_BY.TAG) {
        return groupTransactionsByTag(transactions, report);
    }
    // Default to category grouping
    return groupTransactionsByCategory(transactions, report);
}

/**
 * Formats the group header text
 * @returns Formatted string in the format "GroupName - $Amount" or just "GroupName"
 */
function formatGroupHeader(groupName: string, totalAmount: number, currency: string, shouldShowAmount = true): string {
    if (!shouldShowAmount) {
        return groupName;
    }

    const formattedAmount = CurrencyUtils.convertToDisplayString(Math.abs(totalAmount), currency);
    return `${groupName} - ${formattedAmount}`;
}

export {shouldShowReportLayoutOption, groupTransactionsByCategory, groupTransactionsByTag, calculateGroupTotal, hasOnlyOneGroup, groupTransactions, formatGroupHeader};
