import React from 'react';
import {View} from 'react-native';
import type {StyleProp, ViewStyle} from 'react-native';
import Checkbox from '@components/Checkbox';
import Text from '@components/Text';
import useLocalize from '@hooks/useLocalize';
import useResponsiveLayout from '@hooks/useResponsiveLayout';
import useThemeStyles from '@hooks/useThemeStyles';
import * as CurrencyUtils from '@libs/CurrencyUtils';
import type {GroupedTransactions} from '@src/types/onyx';

type MoneyRequestReportGroupHeaderProps = {
    /** The grouped transaction data */
    group: GroupedTransactions;

    /** Currency code for amount formatting */
    currency: string;

    /** Whether all transactions in this group are selected */
    isSelected?: boolean;

    /** Whether some (but not all) transactions in this group are selected */
    isIndeterminate?: boolean;

    /** Callback when group checkbox is toggled */
    onToggleSelection?: () => void;

    /** Additional styles to apply */
    style?: StyleProp<ViewStyle>;
};

function MoneyRequestReportGroupHeader({
    group,
    currency,
    isSelected = false,
    isIndeterminate = false,
    onToggleSelection,
    style,
}: MoneyRequestReportGroupHeaderProps) {
    const styles = useThemeStyles();
    const {translate} = useLocalize();
    const {shouldUseNarrowLayout} = useResponsiveLayout();

    // Desktop: 12px padding, 28px height
    // Mobile: 16px padding, 44px min height (for touch target)
    const containerStyle = shouldUseNarrowLayout ? styles.reportLayoutGroupHeaderMobile : styles.reportLayoutGroupHeaderDesktop;

    const formattedAmount = CurrencyUtils.convertToDisplayString(Math.abs(group.totalAmount), currency);

    return (
        <View style={[containerStyle, style]}>
            <View style={[styles.flexRow, styles.alignItemsCenter, styles.flex1]}>
                <Checkbox
                    isChecked={isSelected}
                    onPress={onToggleSelection ?? (() => {})}
                    accessibilityLabel={translate('reportLayout.selectGroup', {groupName: group.groupName})}
                    style={styles.mr2}
                    hasError={isIndeterminate}
                />
                <Text
                    style={[styles.reportLayoutGroupHeaderText, styles.ml2]}
                    numberOfLines={1}
                >
                    {`${group.groupName} - ${formattedAmount}`}
                </Text>
            </View>
        </View>
    );
}

MoneyRequestReportGroupHeader.displayName = 'MoneyRequestReportGroupHeader';

export default MoneyRequestReportGroupHeader;
