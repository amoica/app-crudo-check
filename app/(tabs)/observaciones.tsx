// Flujo completo: formulario -> repositorio -> SQLite -> listado

import React, { useCallback, useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';
import {
    crearObservacion,
    listarObservaciones,
    Observation,
    Severity,
} from '@/src/db/observacionesRepo';

const severityOptions: { label: string; value: Exclude<Severity, null> }[] = [
    { label: 'Alta', value: 'alta' },
    { label: 'Media', value: 'media' },
    { label: 'Baja', value: 'baja' },
];

const severityLabels: Record<Exclude<Severity, null>, string> = {
    alta: 'Alta',
    media: 'Media',
    baja: 'Baja',
};

export default function ObservacionesScreen() {
    const [titulo, setTitulo] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [severidad, setSeveridad] = useState<Severity>(null);
    const [observaciones, setObservaciones] = useState<Observation[]>([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const loadObservaciones = useCallback(async () => {
        try {
            setLoading(true);
            const data = await listarObservaciones();
            setObservaciones(data);
        } catch (error) {
            console.error('Error al cargar observaciones', error);
            Alert.alert('Error', 'No se pudieron cargar las observaciones guardadas.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadObservaciones();
    }, [loadObservaciones]);

    async function handleGuardar() {
        const trimmedTitle = titulo.trim();
        const trimmedDescription = descripcion.trim();

        if (!trimmedTitle) {
            Alert.alert('Falta título', 'Ingresa un título para identificar la observación.');
            return;
        }

        if (!trimmedDescription) {
            Alert.alert('Falta descripción', 'La observación necesita una descripción.');
            return;
        }

        try {
            setSaving(true);
            const id = await crearObservacion({
                titulo: trimmedTitle,
                descripcion: trimmedDescription,
                severidad,
            });

            await loadObservaciones(); // Refrescamos la lista con la nueva fila

            Alert.alert('Guardado', `Observación guardada localmente con id: ${id}`);
            setTitulo('');
            setDescripcion('');
            setSeveridad(null);
        } catch (error) {
            console.error('Error al guardar', error);
            Alert.alert('Error', 'No se pudo guardar la observación.');
        } finally {
            setSaving(false);
        }
    }

    function renderObservation({ item }: { item: Observation }) {
        const createdDate = item.created_at ? new Date(item.created_at) : null;
        const createdLabel = createdDate && !Number.isNaN(createdDate.getTime())
            ? createdDate.toLocaleString()
            : '';
        const severidadLabel = item.severidad ? severityLabels[item.severidad] : null;

        return (
            <View style={styles.card}>
                <Text style={styles.cardTitle}>{item.titulo}</Text>
                {severidadLabel ? (
                    <Text style={styles.cardBadge}>Severidad: {severidadLabel}</Text>
                ) : null}
                {item.descripcion ? (
                    <Text style={styles.cardDescription}>{item.descripcion}</Text>
                ) : null}
                {createdLabel ? <Text style={styles.cardMeta}>{createdLabel}</Text> : null}
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={observaciones}
                keyExtractor={(item) => item.id}
                renderItem={renderObservation}
                contentContainerStyle={styles.listContent}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListHeaderComponent={() => (
                    <View style={styles.form}>
                        <Text style={styles.title}>Nueva observación</Text>

                        <Text style={styles.label}>Título</Text>
                        <TextInput
                            style={styles.input}
                            value={titulo}
                            onChangeText={setTitulo}
                            placeholder="Ej: Fuga en válvula principal"
                            autoCapitalize="sentences"
                        />

                        <Text style={styles.label}>Descripción</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={descripcion}
                            onChangeText={setDescripcion}
                            placeholder="Describe la anomalía / hallazgo…"
                            multiline
                            numberOfLines={4}
                            textAlignVertical="top"
                        />

                        <Text style={styles.label}>Severidad</Text>
                        <View style={styles.severityRow}>
                            {severityOptions.map((option, index) => {
                                const isActive = severidad === option.value;
                                return (
                                    <Pressable
                                        key={option.value}
                                        onPress={() => setSeveridad(option.value)}
                                        style={({ pressed }) => [
                                            styles.severityButton,
                                            index < severityOptions.length - 1
                                                ? styles.severityButtonSpacing
                                                : null,
                                            isActive ? styles.severityButtonActive : null,
                                            pressed ? styles.severityButtonPressed : null,
                                        ]}
                                        accessibilityRole="button"
                                        accessibilityState={{ selected: isActive }}
                                    >
                                        <Text
                                            style={[
                                                styles.severityButtonText,
                                                isActive ? styles.severityButtonTextActive : null,
                                            ]}
                                        >
                                            {option.label}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.saveButton,
                                pressed ? styles.saveButtonPressed : null,
                                saving ? styles.saveButtonDisabled : null,
                            ]}
                            onPress={handleGuardar}
                            disabled={saving}
                            accessibilityRole="button"
                        >
                            <Text style={styles.saveButtonText}>
                                {saving ? 'Guardando…' : 'Guardar local'}
                            </Text>
                        </Pressable>
                    </View>
                )}
                ListEmptyComponent={() =>
                    loading ? null : (
                        <Text style={styles.emptyText}>
                            Todavía no hay observaciones guardadas.
                        </Text>
                    )
                }
                refreshing={loading}
                onRefresh={loadObservaciones}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f6f6f8',
    },
    listContent: {
        padding: 16,
        paddingBottom: 32,
    },
    form: {
        marginBottom: 24,
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e4e4e7',
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
        elevation: 2,
    },
    title: {
        fontSize: 20,
        fontWeight: '600',
        marginBottom: 16,
    },
    label: {
        fontWeight: '600',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1,
        borderColor: '#d4d4d8',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: '#fff',
        marginBottom: 14,
    },
    textArea: {
        minHeight: 100,
    },
    severityRow: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    severityButton: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#d4d4d8',
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    severityButtonSpacing: {
        marginRight: 8,
    },
    severityButtonActive: {
        backgroundColor: '#0a7ea4',
        borderColor: '#0a7ea4',
    },
    severityButtonPressed: {
        opacity: 0.85,
    },
    severityButtonText: {
        fontWeight: '500',
        color: '#1f2933',
    },
    severityButtonTextActive: {
        color: '#fff',
    },
    saveButton: {
        marginTop: 8,
        borderRadius: 8,
        backgroundColor: '#111827',
        paddingVertical: 12,
        alignItems: 'center',
    },
    saveButtonPressed: {
        opacity: 0.9,
    },
    saveButtonDisabled: {
        backgroundColor: '#4b5563',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e4e4e7',
        padding: 16,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 4,
    },
    cardBadge: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0a7ea4',
        marginBottom: 8,
    },
    cardDescription: {
        fontSize: 14,
        color: '#374151',
        marginBottom: 12,
    },
    cardMeta: {
        fontSize: 12,
        color: '#6b7280',
    },
    separator: {
        height: 16,
    },
    emptyText: {
        textAlign: 'center',
        color: '#6b7280',
        paddingVertical: 32,
    },
});