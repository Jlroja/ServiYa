// Generado desde Supabase (proyecto ServiYa). Regenerar tras cambios de esquema.
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      categorias: {
        Row: {
          activa: boolean
          created_at: string
          descripcion: string | null
          icono: string | null
          id: number
          nombre: string
          sinonimos: string[]
          slug: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          created_at?: string
          descripcion?: string | null
          icono?: string | null
          id?: never
          nombre: string
          sinonimos?: string[]
          slug: string
        }
        Update: {
          activa?: boolean
          created_at?: string
          descripcion?: string | null
          icono?: string | null
          id?: never
          nombre?: string
          sinonimos?: string[]
          slug?: string
        }
        Relationships: []
      }
      conversaciones: {
        Row: {
          cliente_id: string
          created_at: string
          id: number
          trabajador_id: string
          ultimo_mensaje_en: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          created_at?: string
          id?: never
          trabajador_id: string
          ultimo_mensaje_en?: string | null
        }
        Update: {
          cliente_id?: string
          created_at?: string
          id?: never
          trabajador_id?: string
          ultimo_mensaje_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversaciones_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversaciones_trabajador_id_fkey"
            columns: ["trabajador_id"]
            isOneToOne: false
            referencedRelation: "trabajadores"
            referencedColumns: ["id"]
          },
        ]
      }
      fotos_trabajo: {
        Row: {
          created_at: string
          descripcion: string | null
          id: number
          orden: number
          storage_path: string
          trabajador_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          descripcion?: string | null
          id?: never
          orden?: number
          storage_path: string
          trabajador_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          id?: never
          orden?: number
          storage_path?: string
          trabajador_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fotos_trabajo_trabajador_id_fkey"
            columns: ["trabajador_id"]
            isOneToOne: false
            referencedRelation: "trabajadores"
            referencedColumns: ["id"]
          },
        ]
      }
      mensajes: {
        Row: {
          contenido: string
          conversacion_id: number
          created_at: string
          id: number
          leido_en: string | null
          remitente_id: string
        }
        ComputedFields: never
        Insert: {
          contenido: string
          conversacion_id: number
          created_at?: string
          id?: never
          leido_en?: string | null
          remitente_id: string
        }
        Update: {
          contenido?: string
          conversacion_id?: number
          created_at?: string
          id?: never
          leido_en?: string | null
          remitente_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mensajes_conversacion_id_fkey"
            columns: ["conversacion_id"]
            isOneToOne: false
            referencedRelation: "conversaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mensajes_remitente_id_fkey"
            columns: ["remitente_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notificaciones: {
        Row: {
          created_at: string
          cuerpo: string | null
          enlace: string | null
          id: number
          leida: boolean
          tipo: string
          titulo: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cuerpo?: string | null
          enlace?: string | null
          id?: never
          leida?: boolean
          tipo: string
          titulo: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          cuerpo?: string | null
          enlace?: string | null
          id?: never
          leida?: boolean
          tipo?: string
          titulo?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notificaciones_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          id: string
          nombre_completo: string
          rol: Database["public"]["Enums"]["rol_usuario"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          id: string
          nombre_completo: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          id?: string
          nombre_completo?: string
          rol?: Database["public"]["Enums"]["rol_usuario"]
          updated_at?: string
        }
        Relationships: []
      }
      reportes: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["estado_reporte"]
          id: number
          motivo: string
          reportado_por: string
          resuelto_en: string | null
          resuelto_por: string | null
          trabajador_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_reporte"]
          id?: never
          motivo: string
          reportado_por: string
          resuelto_en?: string | null
          resuelto_por?: string | null
          trabajador_id: string
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_reporte"]
          id?: never
          motivo?: string
          reportado_por?: string
          resuelto_en?: string | null
          resuelto_por?: string | null
          trabajador_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reportes_reportado_por_fkey"
            columns: ["reportado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reportes_resuelto_por_fkey"
            columns: ["resuelto_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reportes_trabajador_id_fkey"
            columns: ["trabajador_id"]
            isOneToOne: false
            referencedRelation: "trabajadores"
            referencedColumns: ["id"]
          },
        ]
      }
      resenas: {
        Row: {
          calificacion: number
          cliente_id: string
          comentario: string | null
          created_at: string
          estado: Database["public"]["Enums"]["estado_resena"]
          id: number
          moderada_en: string | null
          moderada_por: string | null
          trabajador_id: string
        }
        ComputedFields: never
        Insert: {
          calificacion: number
          cliente_id: string
          comentario?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_resena"]
          id?: never
          moderada_en?: string | null
          moderada_por?: string | null
          trabajador_id: string
        }
        Update: {
          calificacion?: number
          cliente_id?: string
          comentario?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_resena"]
          id?: never
          moderada_en?: string | null
          moderada_por?: string | null
          trabajador_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resenas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resenas_trabajador_id_fkey"
            columns: ["trabajador_id"]
            isOneToOne: false
            referencedRelation: "trabajadores"
            referencedColumns: ["id"]
          },
        ]
      }
      solicitudes_admin: {
        Row: {
          created_at: string
          estado: Database["public"]["Enums"]["estado_solicitud_admin"]
          id: number
          motivo: string | null
          propuesto_por: string | null
          resuelta_en: string | null
          resuelta_por: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_solicitud_admin"]
          id?: never
          motivo?: string | null
          propuesto_por?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          usuario_id: string
        }
        Update: {
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_solicitud_admin"]
          id?: never
          motivo?: string | null
          propuesto_por?: string | null
          resuelta_en?: string | null
          resuelta_por?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "solicitudes_admin_propuesto_por_fkey"
            columns: ["propuesto_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_admin_resuelta_por_fkey"
            columns: ["resuelta_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitudes_admin_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      super_admins: {
        Row: {
          created_at: string
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          usuario_id: string
        }
        Update: {
          created_at?: string
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "super_admins_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      suspensiones: {
        Row: {
          created_at: string
          motivo: string
          suspendido_por: string | null
          usuario_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          motivo: string
          suspendido_por?: string | null
          usuario_id: string
        }
        Update: {
          created_at?: string
          motivo?: string
          suspendido_por?: string | null
          usuario_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "suspensiones_suspendido_por_fkey"
            columns: ["suspendido_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suspensiones_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajadores: {
        Row: {
          anios_experiencia: number
          calificacion_promedio: number
          categoria_id: number | null
          created_at: string
          descripcion: string | null
          disponible: boolean
          estado: Database["public"]["Enums"]["estado_trabajador"]
          id: string
          latitud: number | null
          longitud: number | null
          motivo_rechazo: string | null
          oficio_propuesto: string | null
          revisado_en: string | null
          revisado_por: string | null
          solicitud_enviada_en: string | null
          telefono: string
          titular: string | null
          total_resenas: number
          updated_at: string
          zona_cobertura: string | null
        }
        ComputedFields: never
        Insert: {
          anios_experiencia?: number
          calificacion_promedio?: number
          categoria_id?: number | null
          created_at?: string
          descripcion?: string | null
          disponible?: boolean
          estado?: Database["public"]["Enums"]["estado_trabajador"]
          id: string
          latitud?: number | null
          longitud?: number | null
          motivo_rechazo?: string | null
          oficio_propuesto?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          solicitud_enviada_en?: string | null
          telefono: string
          titular?: string | null
          total_resenas?: number
          updated_at?: string
          zona_cobertura?: string | null
        }
        Update: {
          anios_experiencia?: number
          calificacion_promedio?: number
          categoria_id?: number | null
          created_at?: string
          descripcion?: string | null
          disponible?: boolean
          estado?: Database["public"]["Enums"]["estado_trabajador"]
          id?: string
          latitud?: number | null
          longitud?: number | null
          motivo_rechazo?: string | null
          oficio_propuesto?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          solicitud_enviada_en?: string | null
          telefono?: string
          titular?: string | null
          total_resenas?: number
          updated_at?: string
          zona_cobertura?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trabajadores_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trabajadores_id_fkey"
            columns: ["id"]
            isOneToOne: true
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trabajadores_revisado_por_fkey"
            columns: ["revisado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      trabajadores_privado: {
        Row: {
          created_at: string
          direccion: string
          numero_documento: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento"]
          trabajador_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direccion: string
          numero_documento: string
          tipo_documento: Database["public"]["Enums"]["tipo_documento"]
          trabajador_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          direccion?: string
          numero_documento?: string
          tipo_documento?: Database["public"]["Enums"]["tipo_documento"]
          trabajador_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trabajadores_privado_trabajador_id_fkey"
            columns: ["trabajador_id"]
            isOneToOne: true
            referencedRelation: "trabajadores"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_actividad_usuario: {
        Args: { p_usuario: string }
        Returns: {
          conversaciones: number
          mensajes: number
          reportes_hechos: number
          reportes_recibidos: number
          resenas_escritas: number
          resenas_recibidas: number
        }[]
      }
      admin_aprobar_trabajador: {
        Args: {
          p_categoria_id?: number
          p_nueva_categoria?: string
          p_trabajador_id: string
        }
        Returns: number
      }
      admin_clientes: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string | null
          calificacion_dada: number | null
          conversaciones: number
          correo: string
          creado_en: string
          id: string
          mensajes: number
          nombre_completo: string
          reportes: number
          resenas: number
          suspendido: boolean
          ultima_actividad: string | null
          ultimo_ingreso: string | null
        }[]
      }
      admin_conversaciones_usuario: {
        Args: { p_usuario: string }
        Returns: {
          avatar_url: string | null
          contraparte: string
          contraparte_id: string
          conversacion_id: number
          iniciada_en: string
          mensajes_propios: number
          mensajes_total: number
          servicio: string | null
          ultimo_mensaje_en: string | null
        }[]
      }
      admin_editar_trabajador: {
        Args: {
          p_anios: number
          p_categoria_id: number | null
          p_descripcion: string
          p_direccion: string
          p_nombre: string
          p_numero_documento: string
          p_telefono: string
          p_tipo_documento: Database["public"]["Enums"]["tipo_documento"]
          p_trabajador_id: string
          p_zona: string
        }
        Returns: undefined
      }
      admin_eliminar_cuenta: { Args: { p_usuario: string }; Returns: undefined }
      admin_eliminar_incompletos: {
        Args: { p_ids: string[] }
        Returns: {
          id: string
        }[]
      }
      admin_proponer_admin: {
        Args: { p_correo: string; p_motivo?: string }
        Returns: string
      }
      admin_quitar_admin: { Args: { p_usuario: string }; Returns: undefined }
      admin_reactivar_cuenta: {
        Args: { p_usuario: string }
        Returns: undefined
      }
      admin_resolver_solicitud_admin: {
        Args: { p_aceptar: boolean; p_solicitud: number }
        Returns: undefined
      }
      admin_suspender_cuenta: {
        Args: { p_motivo: string; p_usuario: string }
        Returns: undefined
      }
      admin_usuarios: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          correo: string
          creado_en: string
          id: string
          nombre_completo: string
          etapa: string
          rol: Database["public"]["Enums"]["rol_usuario"]
          suspendido: boolean
          tiene_trabajador: boolean
          ultimo_ingreso: string
        }[]
      }
      buscar_trabajadores: {
        Args: {
          p_calificacion_min?: number
          p_categoria_id?: number
          p_distancia_max_km?: number
          p_lat?: number
          p_limite?: number
          p_lng?: number
          p_offset?: number
          p_solo_disponibles?: boolean
          p_texto?: string
        }
        Returns: {
          anios_experiencia: number
          avatar_url: string
          calificacion_promedio: number
          categoria_id: number
          categoria_nombre: string
          descripcion: string
          disponible: boolean
          distancia_km: number
          id: string
          nombre_completo: string
          total_resenas: number
          zona_cobertura: string
        }[]
      }
      elegir_rol_trabajador: { Args: Record<PropertyKey, never>; Returns: boolean }
      enviar_solicitud_trabajador: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      guardar_datos_trabajador: {
        Args: {
          p_categoria_id?: number
          p_direccion: string
          p_numero_documento: string
          p_oficio_propuesto?: string
          p_telefono: string
          p_tipo_documento: Database["public"]["Enums"]["tipo_documento"]
        }
        Returns: undefined
      }
      marcar_conversacion_leida: {
        Args: { p_conversacion_id: number }
        Returns: number
      }
      mensajes_no_leidos: { Args: Record<PropertyKey, never>; Returns: number }
    }
    Enums: {
      estado_reporte: "abierto" | "en_revision" | "resuelto" | "descartado"
      estado_resena: "pendiente" | "aprobada" | "rechazada"
      estado_solicitud_admin: "pendiente" | "aceptada" | "rechazada"
      estado_trabajador: "en_revision" | "aprobado" | "rechazado" | "suspendido"
      rol_usuario: "cliente" | "trabajador" | "admin"
      tipo_documento: "CC" | "CE" | "PPT" | "PAS"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      estado_reporte: ["abierto", "en_revision", "resuelto", "descartado"],
      estado_resena: ["pendiente", "aprobada", "rechazada"],
      estado_solicitud_admin: ["pendiente", "aceptada", "rechazada"],
      estado_trabajador: ["en_revision", "aprobado", "rechazado", "suspendido"],
      rol_usuario: ["cliente", "trabajador", "admin"],
      tipo_documento: ["CC", "CE", "PPT", "PAS"],
    },
  },
} as const
