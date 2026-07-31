import { Text, View } from "@react-pdf/renderer";
import type { CategorySubcategoryRow, LccBaselineRow, LccComparisonRow, LCCResourceRow } from "util/ResultCalculations";
import { Grid, SmallText, type GridCol } from "../components/GeneralComponents";
import { styles } from "../pdfStyles";
import type { Alternative } from "blcc-format/Format";
import { dollarFormatter, numberFormatter } from "util/Util";

type LccResultsTableProps = {
    columns: GridCol[];
    rows: LccComparisonRow[];
};

export function LCCResultsTable({ columns, rows }: LccResultsTableProps) {
    return (
        <View wrap={false}>
            <Text style={styles.subHeading}>Life Cycle Results Comparison</Text>
            <Grid columns={columns} rows={rows} containerStyle={{ marginBottom: 10 }} />
        </View>
    );
}

type LccBaselineTableProps = {
    columnsPt1: GridCol[];
    columnsPt2: GridCol[];
    rows: LccBaselineRow[];
};

export function LCCBaselineTable({ columnsPt1, columnsPt2, rows }: LccBaselineTableProps) {
    return (
        <View wrap={false}>
            <Text style={styles.subHeading}>Life Cycle Results Relative to Baseline Alternative</Text>
            <Grid columns={columnsPt1} rows={rows} containerStyle={{ marginBottom: 10 }} />
            <Grid columns={columnsPt2} rows={rows} containerStyle={{ marginBottom: 10 }} />
        </View>
    );
}

type NpvSubCatProps = {
    alternativeSets: Alternative[][];
    rows: CategorySubcategoryRow[];
};

export function NPVSubTables({ alternativeSets, rows }: NpvSubCatProps) {
    const firstAltSet = alternativeSets[0];
    const remainingAltSets = alternativeSets.slice(1);

    return (
        <>
            <View wrap={false}>
                <Text style={styles.subHeading}>NPV Costs by Cost Subcategory</Text>
                <Grid
                    containerStyle={{ marginBottom: 10, maxWidth: 500 }}
                    columns={[
                        { key: "category", name: "Cost Type" },
                        { key: "subcategory", name: "" },
                        ...firstAltSet.map((alt, i) => {
                            return {
                                key: `${alt.id}`,
                                name: [alt.name],
                                formatter: dollarFormatter,
                            };
                        }),
                    ]}
                    rows={rows}
                />
            </View>
            {...remainingAltSets.map((altSet) => (
                <Grid
                    containerStyle={{ marginBottom: 10, maxWidth: 500 }}
                    key={`${altSet[0].id}`}
                    columns={[
                        { key: "category", name: "Cost Type" },
                        { key: "subcategory", name: "" },
                        ...altSet.map((alt, i) => {
                            return {
                                key: `${alt.id}`,
                                name: [alt.name],
                                formatter: dollarFormatter,
                            };
                        }),
                    ]}
                    rows={rows}
                />
            ))}
        </>
    );
}

type LCCResourceProps = {
    alternativeSets: Alternative[][];
    rows: LCCResourceRow[];
};

export function LCCResourceTables({ alternativeSets, rows }: LCCResourceProps) {
    const firstAltSet = alternativeSets[0];
    const remainingAltSets = alternativeSets.slice(1);

    return (
        <>
            <View wrap={false}>
                <Text style={styles.subHeading}>Life Cycle Resource Consumption and Emissions Comparison</Text>
                <Grid
                    containerStyle={{ marginBottom: 10, maxWidth: 500 }}
                    key={`${firstAltSet[0].id}`}
                    columns={[
                        { key: "category", name: "Resource Type" },
                        { key: "subcategory", name: "" },
                        ...firstAltSet.map((alt, i) => {
                            return {
                                key: `${i}`,
                                name: [alt.name],
                                renderCell: (row: LCCResourceRow, col: { key: string; name: string }) => (
                                    <SmallText text={`${numberFormatter.format(row[col.key] ?? 0)} ${row.units}`} />
                                ),
                            };
                        }),
                    ]}
                    rows={rows}
                />
            </View>
            {remainingAltSets.map((altSet) => (
                <Grid
                    containerStyle={{ marginBottom: 10, maxWidth: 500 }}
                    key={`${altSet[0].id}`}
                    columns={[
                        { key: "category", name: "Resource Type" },
                        { key: "subcategory", name: "" },
                        ...altSet.map((alt, i) => {
                            return {
                                key: `${i}`,
                                name: [alt.name],
                                renderCell: (row: LCCResourceRow, col: { key: string; name: string }) => (
                                    <SmallText text={`${numberFormatter.format(row[col.key] ?? 0)} ${row.units}`} />
                                ),
                            };
                        }),
                    ]}
                    rows={rows}
                />
            ))}
        </>
    );
}
