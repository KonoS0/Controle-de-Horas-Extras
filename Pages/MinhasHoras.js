import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, Calendar, Building2, Filter, TrendingUp } from "lucide-react";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function MinhasHoras() {
  const [filtroMes, setFiltroMes] = useState("todos");
  const [filtroObra, setFiltroObra] = useState("todas");

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ['minhasHorasExtras'],
    queryFn: () => base44.entities.HoraExtra.list('-data'),
  });

  const minhasHorasAprovadas = solicitacoes.filter(s => 
    s.funcionario === user?.full_name && s.status === "aprovada"
  );

  const obras = [...new Set(minhasHorasAprovadas.map(s => s.obra))];

  const solicitacoesFiltradas = minhasHorasAprovadas.filter(s => {
    const matchObra = filtroObra === "todas" || s.obra === filtroObra;
    
    let matchMes = true;
    if (filtroMes !== "todos") {
      const hoje = new Date();
      const mesAtual = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
      const dataHora = new Date(s.data);
      
      if (filtroMes === "atual") {
        matchMes = isWithinInterval(dataHora, {
          start: startOfMonth(mesAtual),
          end: endOfMonth(mesAtual)
        });
      } else if (filtroMes === "anterior") {
        const mesAnterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
        matchMes = isWithinInterval(dataHora, {
          start: startOfMonth(mesAnterior),
          end: endOfMonth(mesAnterior)
        });
      }
    }
    
    return matchObra && matchMes;
  });

  const totalHoras = solicitacoesFiltradas.reduce((sum, s) => sum + (s.total_horas || 0), 0);
  
  const horasPorObra = solicitacoesFiltradas.reduce((acc, s) => {
    acc[s.obra] = (acc[s.obra] || 0) + (s.total_horas || 0);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Minhas Horas Extras</h1>
          <p className="text-slate-600 mt-2">
            Acompanhe todas as suas horas extras aprovadas
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="border-l-4 border-l-blue-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Total de Horas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-blue-600">{totalHoras.toFixed(1)}h</div>
              <p className="text-sm text-slate-500 mt-1">
                {solicitacoesFiltradas.length} solicitações
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Média por Solicitação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-green-600">
                {solicitacoesFiltradas.length > 0 
                  ? (totalHoras / solicitacoesFiltradas.length).toFixed(1) 
                  : "0.0"}h
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-600 hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600 flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Obras
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-purple-600">{obras.length}</div>
              <p className="text-sm text-slate-500 mt-1">
                {Object.keys(horasPorObra).length} com horas registradas
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 shadow-md">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex items-center gap-2 flex-1">
                <Filter className="w-4 h-4 text-slate-500" />
                <Select value={filtroMes} onValueChange={setFiltroMes}>
                  <SelectTrigger>
                    <SelectValue placeholder="Período" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todos">Todos os meses</SelectItem>
                    <SelectItem value="atual">Mês atual</SelectItem>
                    <SelectItem value="anterior">Mês anterior</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2 flex-1">
                <Building2 className="w-4 h-4 text-slate-500" />
                <Select value={filtroObra} onValueChange={setFiltroObra}>
                  <SelectTrigger>
                    <SelectValue placeholder="Obra" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todas">Todas as obras</SelectItem>
                    {obras.map(obra => (
                      <SelectItem key={obra} value={obra}>{obra}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {Object.keys(horasPorObra).length > 0 && (
          <Card className="mb-6 shadow-md">
            <CardHeader className="border-b border-slate-200 bg-slate-50">
              <CardTitle>Horas por Obra</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-4">
                {Object.entries(horasPorObra)
                  .sort(([,a], [,b]) => b - a)
                  .map(([obra, horas]) => (
                    <div key={obra} className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Building2 className="w-5 h-5 text-blue-600" />
                        <span className="font-medium text-slate-900">{obra}</span>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800 text-base px-4 py-1">
                        {horas.toFixed(1)}h
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Histórico Detalhado</h2>
          
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                Carregando histórico...
              </CardContent>
            </Card>
          ) : solicitacoesFiltradas.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Clock className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                <p className="text-slate-500 text-lg">
                  Nenhuma hora extra encontrada com os filtros selecionados
                </p>
              </CardContent>
            </Card>
          ) : (
            solicitacoesFiltradas.map((solicitacao) => (
              <Card key={solicitacao.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-slate-900 mb-2">
                        {solicitacao.obra}
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        <Badge className="bg-green-100 text-green-800 border-green-200 border">
                          Aprovada
                        </Badge>
                        <Badge variant="outline" className="bg-blue-50">
                          <Clock className="w-3 h-3 mr-1" />
                          {solicitacao.total_horas}h
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-500 flex items-center gap-1 mb-1">
                        <Calendar className="w-4 h-4" />
                        Data
                      </p>
                      <p className="font-medium text-slate-900">
                        {format(new Date(solicitacao.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 flex items-center gap-1 mb-1">
                        <Clock className="w-4 h-4" />
                        Horário
                      </p>
                      <p className="font-medium text-slate-900">
                        {solicitacao.horario_inicio} às {solicitacao.horario_fim}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 mb-1">Aprovada por</p>
                      <p className="font-medium text-slate-900">
                        {solicitacao.gestor_responsavel || "Sistema"}
                      </p>
                    </div>
                  </div>

                  {solicitacao.justificativa && (
                    <div className="mt-4 pt-4 border-t border-slate-200">
                      <p className="text-sm text-slate-500 mb-1">Justificativa:</p>
                      <p className="text-sm text-slate-700">{solicitacao.justificativa}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}