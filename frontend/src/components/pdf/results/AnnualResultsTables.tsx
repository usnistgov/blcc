import { Text, View } from "@react-pdf/renderer";
import type { NpvCashflowComparisonSummary } from "blcc-format/ExportTypes";
import type { AnnualCostTypeNpvCashflowRow, NpvCashflowComparisonRow } from "util/ResultCalculations";
import { Grid, type GridCol } from "../components/GeneralComponents";
import { styles } from "../pdfStyles";
import type { Alternative } from "blcc-format/Format";
import { dollarFormatter } from "util/Util";

type NpvComparisonTableProps = {
    alternativeSets: Alternative[][];
    rows: NpvCashflowComparisonRow[];
    summary: NpvCashflowComparisonSummary;
};

export function NPVComparisonTables({ alternativeSets, rows, summary }: NpvComparisonTableProps) {
    const firstAltSet = alternativeSets[0];
    const remainingAltSets = alternativeSets.slice(1);

    return (
        <>
            <View wrap={false}>
                <Text style={styles.heading}>NPV Cash Flow Comparison</Text>
                <Grid
                    containerStyle={{ marginBottom: 10 }}
                    key={`${firstAltSet[0].id}`}
                    columns={[
                        { name: "Year", key: "year" },
                        ...firstAltSet.map((alt, i) => {
                            return { name: alt.name, key: `${alt.id}`, formatter: dollarFormatter };
                        }),
                    ]}
                    rows={rows}
                    summary={summary}
                />
            </View>
            {...remainingAltSets.map((altSet) => (
                <Grid
                    containerStyle={{ marginBottom: 10 }}
                    key={`${altSet[0].id}`}
                    columns={[
                        { name: "Year", key: "year" },
                        ...altSet.map((alt, i) => {
                            return { name: alt.name, key: `${alt.id}`, formatter: dollarFormatter };
                        }),
                    ]}
                    rows={rows}
                    summary={summary}
                />
            ))}
        </>
    );
}

type NpvAltTableProps = {
    columns: GridCol[];
    rows: AnnualCostTypeNpvCashflowRow[];
};

export function CashFlowCostType({ columns, rows }: NpvAltTableProps) {
    return (
        <View wrap={false}>
            <Text style={styles.subHeading}>Cash Flow by Cost Type</Text>
            <Grid columns={columns} rows={rows} containerStyle={{ marginBottom: 10 }} fontSize={8} />
        </View>
    );
}
