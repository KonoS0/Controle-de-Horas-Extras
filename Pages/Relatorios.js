import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, Users, Building2, Calendar, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Relatorios() {
  const [filtroMes, setFiltroMes] = useState("atual");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ['todasSolicitacoes'],
    queryFn: () => base44.entities.HoraExtra.list('-created_date'),
  });

  const solicitacoesFiltradas = solicitacoes.filter(s => {
    if (filtroMes === "todas") return true;
    
    const hoje = new Date();
    const dataHora = new Date(s.created_date);
    
    if (filtroMes === "atual") {
      return isWithinInterval(dataHora, {
        start: startOfMonth(hoje),
        end: endOfMonth(hoje)
      });
    }
    
    if (filtroMes === "anterior") {
      const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
      return isWithinInterval(dataHora, {
        start: startOfMonth(mesAnterior),
        end: endOfMonth(mesAnterior)
      });
    }
    
    return true;
  });

  const stats = {
    total: solicitacoesFiltradas.length,
    aprovadas: solicitacoesFiltradas.filter(s => s.status === "aprovada").length,
    reprovadas: solicitacoesFiltradas.filter(s => s.status === "reprovada").length,
    pendentes: solicitacoesFiltradas.filter(s => s.status === "pendente").length,
    totalHoras: solicitacoesFiltradas
      .filter(s => s.status === "aprovada")
      .reduce((sum, s) => sum + (s.total_horas || 0), 0)
  };

  const horasPorObra = Object.entries(
    solicitacoesFiltradas
      .filter(s => s.status === "aprovada")
      .reduce((acc, s) => {
        acc[s.obra] = (acc[s.obra] || 0) + (s.total_horas || 0);
        return acc;
      }, {})
  ).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(1)) }))
   .sort((a, b) => b.value - a.value)
   .slice(0, 6);

  const statusData = [
    { name: 'Aprovadas', value: stats.aprovadas, color: '#10b981' },
    { name: 'Reprovadas', value: stats.reprovadas, color: '#ef4444' },
    { name: 'Pendentes', value: stats.pendentes, color: '#f59e0b' }
  ].filter(item => item.value > 0);

  const horasPorEncarregado = Object.entries(
    solicitacoesFiltradas
      .filter(s => s.status === "aprovada")
      .reduce((acc, s) => {
        acc[s.encarregado] = (acc[s.encarregado] || 0) + (s.total_horas || 0);
        return acc;
      }, {})
  ).map(([name, value]) => ({ name, value: parseFloat(value.toFixed(1)) }))
   .sort((a, b) => b.value - a.value)
   .slice(0, 5);

  const exportarCSV = () => {
    const headers = ['Data', 'Funcionário', 'Obra', 'Encarregado', 'Horas', 'Status', 'Justificativa'];
    const rows = solicitacoesFiltradas.map(s => [
      format(new Date(s.data), 'dd/MM/yyyy'),
      s.funcionario,
      s.obra,
      s.encarregado,
      s.total_horas,
      s.status,
      s.justificativa
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `relatorio-horas-extras-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    link.click();
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <BarChart3 className="w-8 h-8 text-blue-600" />
              Relatórios e Análises
            </h1>
            <p className="text-slate-600 mt-2">
              Visualize estatísticas e insights sobre horas extras
            </p>
          </div>
          <div className="flex gap-3">
            <Select value={filtroMes} onValueChange={setFiltroMes}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="atual">Mês atual</SelectItem>
                <SelectItem value="anterior">Mês anterior</SelectItem>
                <SelectItem value="todas">Todos</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={exportarCSV} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Total de Solicitações
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-slate-900">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Total de Horas Aprovadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">{stats.totalHoras.toFixed(1)}h</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Taxa de Aprovação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-yellow-600">
                {stats.total > 0 ? Math.round((stats.aprovadas / stats.total) * 100) : 0}%
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Média por Solicitação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-purple-600">
                {stats.aprovadas > 0 ? (stats.totalHoras / stats.aprovadas).toFixed(1) : 0}h
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <Card className="shadow-lg">
            <CardHeader className="border-b border-slate-200">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Horas por Obra
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {horasPorObra.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={horasPorObra}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" name="Horas" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-slate-500">
                  Sem dados para exibir
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader className="border-b border-slate-200">
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Distribuição por Status
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-64 flex items-center justify-center text-slate-500">
                  Sem dados para exibir
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="border-b border-slate-200">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Top 5 Encarregados - Horas Aprovadas
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {horasPorEncarregado.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={horasPorEncarregado} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#10b981" name="Horas" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-slate-500">
                Sem dados para exibir
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}